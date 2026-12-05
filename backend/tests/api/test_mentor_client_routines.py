"""Consent-gated mentor access to a client's routines (F-043).

Access is re-checked on every request: revoking consent or an admin
unassignment must block the mentor's very next call (ADR-0007).
"""

from typing import Any

from helpers import PASSWORD, registration_payload
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.infrastructure.db.models import MentorProfile, SystemLog, User

REGISTER_URL = "/api/v1/auth/register"
LOGIN_URL = "/api/v1/auth/login"
ME_URL = "/api/v1/auth/me"
SELECTED_URL = "/api/v1/mentors/selected"
ROUTINES_URL = "/api/v1/routines"
UNASSIGN_URL = "/api/v1/admin/mentors/unassign"


def client_routines_url(client_id: str) -> str:
    """Return the mentor-scoped routines path for one client."""
    return f"/api/v1/mentors/clients/{client_id}/routines"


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


async def _set_role(
    factory: async_sessionmaker[AsyncSession], email: str, role: str
) -> None:
    async with factory() as session:
        user = await session.scalar(select(User).where(User.email == email))
        assert user is not None
        user.role = role
        if role == "mentor":
            session.add(
                MentorProfile(user_id=user.id, headline="مشاور", bio="سابقه")
            )
        await session.commit()


async def _pair(
    client: AsyncClient, factory: async_sessionmaker[AsyncSession]
) -> tuple[str, str]:
    """Register a user and a mentor, grant consent, and create a routine."""
    await _register(client, "client@example.com")
    await _register(client, "mentor@example.com")
    await _set_role(factory, "mentor@example.com", "mentor")

    await _login(client, "client@example.com")
    client_id = (await _me(client))["id"]
    await client.post(ROUTINES_URL, json={"title": "Morning run"})

    await _login(client, "mentor@example.com")
    mentor_id = (await _me(client))["id"]

    await _login(client, "client@example.com")
    selected = await client.put(SELECTED_URL, json={"mentor_id": mentor_id})
    assert selected.status_code == 200, selected.text

    return client_id, mentor_id


async def test_mentor_reads_a_consenting_clients_routines(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    client_id, _ = await _pair(client, db_session_factory)

    await _login(client, "mentor@example.com")
    response = await client.get(client_routines_url(client_id))

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["total"] == 1
    assert body["items"][0]["title"] == "Morning run"
    assert body["items"][0]["total_checkins"] == 0


async def test_revoked_consent_blocks_the_next_request(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    client_id, _ = await _pair(client, db_session_factory)

    await _login(client, "client@example.com")
    revoked = await client.delete(SELECTED_URL)
    assert revoked.status_code == 204

    await _login(client, "mentor@example.com")
    response = await client.get(client_routines_url(client_id))

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "MENTOR_ACCESS_DENIED"


async def test_a_regular_user_cannot_read_client_routines(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    client_id, _ = await _pair(client, db_session_factory)
    await _register(client, "other@example.com")

    await _login(client, "other@example.com")
    response = await client.get(client_routines_url(client_id))

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"


async def test_admin_unassignment_ends_the_pairing(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    client_id, mentor_id = await _pair(client, db_session_factory)

    await _register(client, "admin@example.com")
    await _set_role(db_session_factory, "admin@example.com", "admin")
    await _login(client, "admin@example.com")

    unassigned = await client.post(
        UNASSIGN_URL, json={"user_id": client_id, "mentor_id": mentor_id}
    )
    assert unassigned.status_code == 204, unassigned.text

    await _login(client, "mentor@example.com")
    blocked = await client.get(client_routines_url(client_id))
    assert blocked.status_code == 403
    assert blocked.json()["error"]["code"] == "MENTOR_ACCESS_DENIED"

    async with db_session_factory() as session:
        log = await session.scalar(
            select(SystemLog).where(SystemLog.event == "mentor.unassigned")
        )
    assert log is not None
