"""Routine routes. HTTP concerns only; ownership rules live in the service."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.infrastructure.db.models import Routine, User
from app.infrastructure.db.session import get_session
from app.schemas.routine import (
    RoutineCreate,
    RoutineListResponse,
    RoutineResponse,
    RoutineUpdate,
)
from app.services import checkins, plans
from app.services.checkins import RoutineStats
from app.services.routines import (
    create_routine,
    delete_routine,
    get_routine,
    list_routines,
    update_routine,
)

router = APIRouter(prefix="/api/v1/routines", tags=["routines"])

SessionDep = Annotated[AsyncSession, Depends(get_session)]
CurrentUserDep = Annotated[User, Depends(get_current_user)]


def _response(routine: Routine, stats: RoutineStats) -> RoutineResponse:
    """Combine a routine row with its completion figures (F-043)."""
    return RoutineResponse(
        id=routine.id,
        title=routine.title,
        description=routine.description,
        is_active=routine.is_active,
        created_at=routine.created_at,
        updated_at=routine.updated_at,
        checked_in_today=stats.checked_in_today,
        streak=stats.streak,
        total_checkins=stats.total_checkins,
    )


async def _response_for(
    session: AsyncSession, user: User, routine: Routine
) -> RoutineResponse:
    """Build one routine response with freshly computed stats."""
    return _response(routine, await checkins.routine_stats(session, user, routine))


@router.post("", status_code=status.HTTP_201_CREATED, response_model=RoutineResponse)
async def create(
    payload: RoutineCreate,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> RoutineResponse:
    """Create a routine owned by the signed-in user (FR-F005-001).

    The account's plan limit is enforced here, never in the client.
    """
    await plans.enforce_routine_quota(session, current_user)
    routine = await create_routine(
        session,
        current_user,
        title=payload.title,
        description=payload.description,
    )
    return await _response_for(session, current_user, routine)


@router.get("", response_model=RoutineListResponse)
async def list_own(
    current_user: CurrentUserDep,
    session: SessionDep,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> RoutineListResponse:
    """List the signed-in user's live routines (FR-F005-002)."""
    routines, total = await list_routines(
        session, current_user, limit=limit, offset=offset
    )
    stats = await checkins.stats_for_routines(
        session, current_user, [routine.id for routine in routines]
    )
    return RoutineListResponse(
        items=[_response(routine, stats[routine.id]) for routine in routines],
        total=total,
    )


@router.get("/{routine_id}", response_model=RoutineResponse)
async def get_one(
    routine_id: uuid.UUID,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> RoutineResponse:
    """Return one routine the caller owns."""
    routine = await get_routine(session, current_user, routine_id)
    return await _response_for(session, current_user, routine)


@router.put("/{routine_id}", response_model=RoutineResponse)
async def update_one(
    routine_id: uuid.UUID,
    payload: RoutineUpdate,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> RoutineResponse:
    """Partially update a routine the caller owns (FR-F005-003)."""
    routine = await update_routine(session, current_user, routine_id, payload)
    return await _response_for(session, current_user, routine)


@router.delete("/{routine_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_one(
    routine_id: uuid.UUID,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> None:
    """Soft-delete a routine the caller owns (FR-F005-004)."""
    await delete_routine(session, current_user, routine_id)


@router.post("/{routine_id}/check-in", response_model=RoutineResponse)
async def check_in_today(
    routine_id: uuid.UUID,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> RoutineResponse:
    """Record the caller's check-in for today in their stored time zone."""
    routine = await get_routine(session, current_user, routine_id)
    await checkins.check_in(session, current_user, routine)
    return await _response_for(session, current_user, routine)


@router.delete("/{routine_id}/check-in", response_model=RoutineResponse)
async def undo_check_in_today(
    routine_id: uuid.UUID,
    current_user: CurrentUserDep,
    session: SessionDep,
) -> RoutineResponse:
    """Undo today's check-in, returning the routine's updated stats."""
    routine = await get_routine(session, current_user, routine_id)
    await checkins.undo_check_in(session, current_user, routine)
    return await _response_for(session, current_user, routine)
