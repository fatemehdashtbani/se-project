from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.infrastructure.db.models import ChecklistItem
from app.schemas.checklist import ChecklistItemCreate

async def create_item(session: AsyncSession, user_id: UUID, data: ChecklistItemCreate) -> ChecklistItem:
    item = ChecklistItem(**data.model_dump(), user_id=user_id)
    session.add(item)
    await session.commit()
    await session.refresh(item)
    return item

async def get_items(session: AsyncSession, user_id: UUID):
    result = await session.execute(select(ChecklistItem).where(ChecklistItem.user_id == user_id))
    return result.scalars().all()
