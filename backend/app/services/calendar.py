from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.infrastructure.db.models import CalendarEvent
from app.schemas.calendar import CalendarEventCreate

async def create_event(session: AsyncSession, user_id: UUID, data: CalendarEventCreate) -> CalendarEvent:
    event = CalendarEvent(**data.model_dump(), user_id=user_id)
    session.add(event)
    await session.commit()
    await session.refresh(event)
    return event

async def get_events(session: AsyncSession, user_id: UUID):
    result = await session.execute(select(CalendarEvent).where(CalendarEvent.user_id == user_id))
    return result.scalars().all()
