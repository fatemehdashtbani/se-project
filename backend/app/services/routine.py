from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from fastapi import HTTPException
from datetime import datetime, UTC
from app.infrastructure.db.models import Routine
from app.schemas.routine import RoutineCreate, RoutineUpdate

async def create_routine(session: AsyncSession, user_id: UUID, data: RoutineCreate) -> Routine:
    routine = Routine(**data.model_dump(), user_id=user_id)
    session.add(routine)
    await session.commit()
    await session.refresh(routine)
    return routine

async def get_routines(session: AsyncSession, user_id: UUID):
    result = await session.execute(select(Routine).where(Routine.user_id == user_id, Routine.is_active == True))
    return result.scalars().all()

async def get_routine(session: AsyncSession, user_id: UUID, routine_id: UUID) -> Routine:
    result = await session.execute(select(Routine).where(Routine.id == routine_id, Routine.user_id == user_id, Routine.is_active == True))
    routine = result.scalar_one_or_none()
    if not routine:
        raise HTTPException(status_code=404, detail="Routine not found")
    return routine

async def update_routine(session: AsyncSession, user_id: UUID, routine_id: UUID, data: RoutineUpdate) -> Routine:
    routine = await get_routine(session, user_id, routine_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(routine, key, value)
    await session.commit()
    await session.refresh(routine)
    return routine

async def delete_routine(session: AsyncSession, user_id: UUID, routine_id: UUID) -> None:
    routine = await get_routine(session, user_id, routine_id)
    routine.is_active = False
    routine.deleted_at = datetime.now(UTC)
    await session.commit()
