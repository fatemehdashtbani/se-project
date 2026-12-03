from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.db.session import get_session
from app.schemas.mentor_profile import MentorProfileResponse
from app.services import mentor_profile as mentor_service

router = APIRouter(prefix="/api/v1/mentors", tags=["mentors"])

@router.get("/", response_model=List[MentorProfileResponse])
async def list_mentors(session: AsyncSession = Depends(get_session)):
    return await mentor_service.get_all_mentors(session)
