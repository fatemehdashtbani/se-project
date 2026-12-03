from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.infrastructure.db.models import MentorApplication
from app.schemas.mentor import MentorApplicationCreate

async def create_application(session: AsyncSession, user_id: UUID, data: MentorApplicationCreate) -> MentorApplication:
    app_obj = MentorApplication(**data.model_dump(), user_id=user_id, status="pending")
    session.add(app_obj)
    await session.commit()
    await session.refresh(app_obj)
    return app_obj

async def get_applications(session: AsyncSession):
    result = await session.execute(select(MentorApplication).order_by(MentorApplication.created_at.desc()))
    return result.scalars().all()

async def update_status(session: AsyncSession, app_id: UUID, status: str) -> MentorApplication:
    result = await session.execute(select(MentorApplication).where(MentorApplication.id == app_id))
    app_obj = result.scalar_one_or_none()
    if app_obj:
        app_obj.status = status
        await session.commit()
        await session.refresh(app_obj)
    return app_obj
