from fastapi import APIRouter, Depends
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.mentor_message import MentorMessageCreate, MentorMessageResponse
from app.services import mentor_message as msg_service

router = APIRouter(prefix="/api/v1/mentor-messages", tags=["mentor-messages"])

@router.post("/", response_model=MentorMessageResponse)
async def send_msg(
    data: MentorMessageCreate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    return await msg_service.send_message(session, current_user.id, data)

@router.get("/{other_id}", response_model=List[MentorMessageResponse])
async def get_msgs(
    other_id: UUID,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    return await msg_service.get_thread(session, current_user.id, other_id)
