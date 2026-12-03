from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.infrastructure.db.models import Note
from app.schemas.note import NoteCreate

async def create_note(session: AsyncSession, user_id: UUID, data: NoteCreate) -> Note:
    note = Note(**data.model_dump(), user_id=user_id)
    session.add(note)
    await session.commit()
    await session.refresh(note)
    return note

async def get_notes(session: AsyncSession, user_id: UUID):
    result = await session.execute(select(Note).where(Note.user_id == user_id).order_by(Note.created_at.desc()))
    return result.scalars().all()
