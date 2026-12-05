"""Integration tests for daily check-ins, streaks and local-day correctness (F-043)."""

import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Any

from helpers import PASSWORD, registration_payload
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.infrastructure.db.models import RoutineCheckIn, User
from app.services.checkins import local_date_in_zone

ROUTINES_URL = "/api/v1/routines"
REGISTER_URL = "/api/v1/auth/register"
LOGIN_URL = "/api/v1/auth/login"
ME_URL = "/api/v1/auth/me"
TIMEZONE_URL = "/api/v1/auth/me/timezone"
ADMIN_USERS_URL = "/api/v1/admin/users"


async def _register(client: AsyncClient, email: str) -> None:
    response = await client.post(REGISTER_URL, json=registration_payload(email))
    assert response.status_code == 201, response.text


async def _login(client: AsyncClient, email: str) -> None:
    response = await client.post(
        LOGIN_URL, json={"identifier": email, "password": PASSWORD}
    )
    assert response.status_code == 200, response.text


async def _me(client: AsyncClient) -> dict[str, Any]:
    response = await client.get(ME_URL)
    assert response.status_code == 200, response.text
    body: dict[str, Any] = response.json()
    return body


async def _routine(client: AsyncClient, title: str = "Morning run") -> dict[str, Any]:
    response = await client.post(ROUTINES_URL, json={"title": title})
    assert response.status_code == 201, response.text
    body: dict[str, Any] = response.json()
    return body


def test_local_date_is_derived_from_the_users_zone() -> None:
    """23:30 UTC is already the next day in Tehran but not in New York."""
    instant = datetime(2026, 1, 1, 23, 30, tzinfo=UTC)

    assert local_date_in_zone("UTC", instant) == date(2026, 1, 1)
    assert local_date_in_zone("Asia/Tehran", instant) == date(2026, 1, 2)
    assert local_date_in_zone("America/New_York", instant) == date(2026, 1, 1)


def test_unknown_zone_falls_back_to_utc() -> None:
    instant = datetime(2026, 1, 1, 10, 0, tzinfo=UTC)

    assert local_date_in_zone("Not/AZone", instant) == date(2026, 1, 1)


async def test_check_in_requires_authentication(client: AsyncClient) -> None:
    routine_id = uuid.uuid4()

    posted = await client.post(f"{ROUTINES_URL}/{routine_id}/check-in")
    removed = await client.delete(f"{ROUTINES_URL}/{routine_id}/check-in")

    for response in (posted, removed):
        assert response.status_code == 401
        assert response.json()["error"]["code"] == "UNAUTHORIZED"


async def test_check_in_records_today_once(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    routine = await _routine(client)

    first = await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")
    assert first.status_code == 200, first.text
    assert first.json()["checked_in_today"] is True
    assert first.json()["streak"] == 1
    assert first.json()["total_checkins"] == 1

    # A repeated request (double click, retry) must not create a second row.
    second = await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")
    assert second.status_code == 200
    assert second.json()["total_checkins"] == 1
    assert second.json()["streak"] == 1

    async with db_session_factory() as session:
        rows = list(
            (
                await session.scalars(
                    select(RoutineCheckIn).where(
                        RoutineCheckIn.routine_id == uuid.UUID(routine["id"])
                    )
                )
            ).all()
        )
    assert len(rows) == 1
    assert rows[0].timezone == "UTC"
    assert rows[0].local_date == local_date_in_zone("UTC")


async def test_check_in_uses_the_stored_timezone(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    changed = await client.put(TIMEZONE_URL, json={"timezone": "Asia/Tehran"})
    assert changed.status_code == 200, changed.text
    routine = await _routine(client)

    await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")

    async with db_session_factory() as session:
        row = await session.scalar(
            select(RoutineCheckIn).where(
                RoutineCheckIn.routine_id == uuid.UUID(routine["id"])
            )
        )
    assert row is not None
    assert row.timezone == "Asia/Tehran"
    assert row.local_date == local_date_in_zone("Asia/Tehran")


async def test_undo_clears_todays_check_in(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    routine = await _routine(client)
    await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")

    undone = await client.delete(f"{ROUTINES_URL}/{routine['id']}/check-in")

    assert undone.status_code == 200
    assert undone.json()["checked_in_today"] is False
    assert undone.json()["streak"] == 0
    assert undone.json()["total_checkins"] == 0

    again = await client.delete(f"{ROUTINES_URL}/{routine['id']}/check-in")
    assert again.status_code == 200
    assert again.json()["total_checkins"] == 0


async def test_check_in_of_a_foreign_routine_is_not_found(client: AsyncClient) -> None:
    await _register(client, "owner@example.com")
    await _register(client, "intruder@example.com")
    await _login(client, "owner@example.com")
    routine = await _routine(client)

    await _login(client, "intruder@example.com")
    response = await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "ROUTINE_NOT_FOUND"


async def test_streak_counts_consecutive_local_days(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    routine = await _routine(client)
    user_id = uuid.UUID((await _me(client))["id"])
    routine_id = uuid.UUID(routine["id"])
    today = local_date_in_zone("UTC")

    # Yesterday and the day before are already recorded; today completes three.
    async with db_session_factory() as session:
        session.add_all(
            [
                RoutineCheckIn(
                    routine_id=routine_id,
                    user_id=user_id,
                    local_date=today - timedelta(days=offset),
                    timezone="UTC",
                )
                for offset in (1, 2)
            ]
        )
        await session.commit()

    response = await client.post(f"{ROUTINES_URL}/{routine_id}/check-in")

    assert response.status_code == 200
    assert response.json()["streak"] == 3
    assert response.json()["total_checkins"] == 3


async def test_admin_user_detail_carries_check_in_stats(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    routine = await _routine(client)
    await client.post(f"{ROUTINES_URL}/{routine['id']}/check-in")
    owner_id = (await _me(client))["id"]

    await _register(client, "admin@example.com")
    async with db_session_factory() as session:
        admin = await session.scalar(
            select(User).where(User.email == "admin@example.com")
        )
        assert admin is not None
        admin.role = "admin"
        await session.commit()
    await _login(client, "admin@example.com")

    detail = await client.get(f"{ADMIN_USERS_URL}/{owner_id}")

    assert detail.status_code == 200, detail.text
    summary = detail.json()["routines"][0]
    assert summary["checked_in_today"] is True
    assert summary["streak"] == 1
    assert summary["total_checkins"] == 1
