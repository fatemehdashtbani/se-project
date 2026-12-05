"""Integration tests for subscription plans and plan-limit enforcement (F-043)."""

from typing import Any

from helpers import PASSWORD, registration_payload
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.infrastructure.db.models import (
    SubscriptionPlan,
    SystemLog,
    User,
)

PLANS_URL = "/api/v1/plans"
ADMIN_PLANS_URL = "/api/v1/admin/plans"
ADMIN_USERS_URL = "/api/v1/admin/users"
ADMIN_LOGS_URL = "/api/v1/admin/logs"
ROUTINES_URL = "/api/v1/routines"
REGISTER_URL = "/api/v1/auth/register"
LOGIN_URL = "/api/v1/auth/login"
ME_URL = "/api/v1/auth/me"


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


async def _seed_plans(
    factory: async_sessionmaker[AsyncSession], *, free_limit: int | None = 5
) -> None:
    """Insert the two catalogue rows the migration seeds in a real database."""
    async with factory() as session:
        session.add_all(
            [
                SubscriptionPlan(
                    code="free",
                    name="رایگان",
                    description="شروع رایگان",
                    price_monthly_toman=0,
                    max_routines=free_limit,
                    mentor_access=False,
                ),
                SubscriptionPlan(
                    code="pro",
                    name="پرو",
                    description="روتین نامحدود",
                    price_monthly_toman=149_000,
                    max_routines=None,
                    mentor_access=True,
                ),
            ]
        )
        await session.commit()


async def _promote_admin(
    factory: async_sessionmaker[AsyncSession], email: str
) -> None:
    async with factory() as session:
        user = await session.scalar(select(User).where(User.email == email))
        assert user is not None
        user.role = "admin"
        await session.commit()


async def _admin_client(
    client: AsyncClient, factory: async_sessionmaker[AsyncSession]
) -> None:
    await _register(client, "admin@example.com")
    await _promote_admin(factory, "admin@example.com")
    await _login(client, "admin@example.com")


async def _create_routine(client: AsyncClient, title: str) -> Any:
    return await client.post(ROUTINES_URL, json={"title": title})


async def test_plans_require_authentication(client: AsyncClient) -> None:
    response = await client.get(PLANS_URL)

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


async def test_overview_reports_the_current_plan_and_usage(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _seed_plans(db_session_factory)
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")

    empty = await client.get(PLANS_URL)
    assert empty.status_code == 200
    body = empty.json()
    assert body["current_plan"]["code"] == "free"
    assert body["active_routines_count"] == 0
    assert {plan["code"] for plan in body["plans"]} == {"free", "pro"}

    await _create_routine(client, "Morning run")

    used = (await client.get(PLANS_URL)).json()
    assert used["active_routines_count"] == 1


async def test_free_plan_rejects_a_routine_over_the_limit(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    """The limit is enforced server-side, so a direct call cannot bypass it."""
    await _seed_plans(db_session_factory, free_limit=2)
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")

    assert (await _create_routine(client, "One")).status_code == 201
    assert (await _create_routine(client, "Two")).status_code == 201

    blocked = await _create_routine(client, "Three")

    assert blocked.status_code == 403
    assert blocked.json()["error"]["code"] == "PLAN_LIMIT_REACHED"


async def test_missing_plan_row_keeps_routines_unlimited(
    client: AsyncClient,
) -> None:
    """Accounts created before the catalogue existed must not be locked out."""
    await _register(client, "legacy@example.com")
    await _login(client, "legacy@example.com")

    for index in range(6):
        assert (await _create_routine(client, f"Routine {index}")).status_code == 201


async def test_admin_lists_and_updates_plans_with_an_audit_entry(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _register(client, "owner@example.com")
    await _seed_plans(db_session_factory)
    await _admin_client(client, db_session_factory)

    listed = await client.get(ADMIN_PLANS_URL)
    assert listed.status_code == 200
    items = listed.json()["items"]
    assert listed.json()["total"] == 2
    free = next(item for item in items if item["code"] == "free")
    assert free["subscribers_count"] == 2
    assert free["updated_at"] is not None
    free_id = free["id"]

    updated = await client.put(
        f"{ADMIN_PLANS_URL}/{free_id}",
        json={"name": "رایگان پلاس", "max_routines": 3},
    )

    assert updated.status_code == 200, updated.text
    assert updated.json()["name"] == "رایگان پلاس"
    assert updated.json()["max_routines"] == 3

    async with db_session_factory() as session:
        log = await session.scalar(
            select(SystemLog).where(SystemLog.event == "plan.updated")
        )
    assert log is not None
    assert log.level == "audit"


async def test_non_admin_cannot_read_or_update_plans(client: AsyncClient) -> None:
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")

    listed = await client.get(ADMIN_PLANS_URL)
    updated = await client.put(
        f"{ADMIN_PLANS_URL}/00000000-0000-4000-8000-000000000000",
        json={"name": "x"},
    )

    for response in (listed, updated):
        assert response.status_code == 403
        assert response.json()["error"]["code"] == "FORBIDDEN"


async def test_admin_moves_a_user_to_another_plan(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _seed_plans(db_session_factory)
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    user_id = (await _me(client))["id"]

    await _admin_client(client, db_session_factory)
    changed = await client.post(
        f"{ADMIN_USERS_URL}/{user_id}/plan", json={"plan_code": "pro"}
    )

    assert changed.status_code == 200, changed.text
    assert changed.json()["plan_code"] == "pro"

    await _login(client, "owner@example.com")
    overview = (await client.get(PLANS_URL)).json()
    assert overview["current_plan"]["code"] == "pro"
    assert overview["current_plan"]["max_routines"] is None

    async with db_session_factory() as session:
        log = await session.scalar(
            select(SystemLog).where(SystemLog.event == "user.plan_changed")
        )
    assert log is not None


async def test_admin_cannot_change_their_own_plan(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _seed_plans(db_session_factory)
    await _admin_client(client, db_session_factory)
    admin_id = (await _me(client))["id"]

    response = await client.post(
        f"{ADMIN_USERS_URL}/{admin_id}/plan", json={"plan_code": "pro"}
    )

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "CANNOT_TARGET_SELF"


async def test_admin_user_detail_includes_plan_and_routines(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    await _seed_plans(db_session_factory)
    await _register(client, "owner@example.com")
    await _login(client, "owner@example.com")
    user_id = (await _me(client))["id"]
    routine = (await _create_routine(client, "Morning run")).json()

    await _admin_client(client, db_session_factory)
    detail = await client.get(f"{ADMIN_USERS_URL}/{user_id}")

    assert detail.status_code == 200, detail.text
    body = detail.json()
    assert body["user"]["plan_code"] == "free"
    assert body["user"]["routines_count"] == 1
    assert body["mentor"] is None
    assert body["routines"][0]["id"] == routine["id"]
    assert body["routines"][0]["total_checkins"] == 0
