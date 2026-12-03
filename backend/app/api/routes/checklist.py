from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.checklist import ChecklistItemCreate, ChecklistItemResponse
from app.services import checklist as checklist_service

router = APIRouter(prefix="/api/v1/checklist", tags=["checklist"])

@router.get("/", response_model=List[ChecklistItemResponse])
async def list_items(current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await checklist_service.get_items(session, current_user.id)

@router.post("/", response_model=ChecklistItemResponse)
async def create_item(data: ChecklistItemCreate, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await checklist_service.create_item(session, current_user.id, data)
