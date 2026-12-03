from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.infrastructure.db.models import MentorProfile

async def get_all_mentors(session: AsyncSession):
    result = await session.execute(select(MentorProfile))
    return result.scalars().all()
