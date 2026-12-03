from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user, require_role
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.mentor_program import MentorProgramCreate, MentorProgramResponse
from app.services import mentor_program as program_service

router = APIRouter(prefix="/api/v1/mentor-programs", tags=["mentor-programs"])

@router.post("/", response_model=MentorProgramResponse)
async def create_program(
    data: MentorProgramCreate,
    current_user: User = Depends(require_role("mentor")),
    session: AsyncSession = Depends(get_session)
):
    return await program_service.create_program(session, current_user.id, data)

@router.get("/my", response_model=List[MentorProgramResponse])
async def get_my_programs(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    if current_user.role == "mentor":
        return await program_service.get_programs_by_mentor(session, current_user.id)
    return await program_service.get_programs_for_user(session, current_user.id)
