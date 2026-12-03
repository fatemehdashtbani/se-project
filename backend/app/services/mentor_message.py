from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from uuid import UUID
from app.infrastructure.db.models import MentorMessage
from app.schemas.mentor_message import MentorMessageCreate

async def send_message(session: AsyncSession, sender_id: UUID, data: MentorMessageCreate) -> MentorMessage:
    msg = MentorMessage(**data.model_dump(), sender_id=sender_id)
    session.add(msg)
    await session.commit()
    await session.refresh(msg)
    return msg

async def get_thread(session: AsyncSession, user_id: UUID, other_id: UUID):
    result = await session.execute(
        select(MentorMessage).where(
            or_(
                and_(MentorMessage.sender_id == user_id, MentorMessage.receiver_id == other_id),
                and_(MentorMessage.sender_id == other_id, MentorMessage.receiver_id == user_id)
            )
        ).order_by(MentorMessage.created_at.asc())
    )
    return result.scalars().all()
