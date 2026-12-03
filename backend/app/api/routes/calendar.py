from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.calendar import CalendarEventCreate, CalendarEventResponse
from app.services import calendar as calendar_service

router = APIRouter(prefix="/api/v1/calendar", tags=["calendar"])

@router.get("/", response_model=List[CalendarEventResponse])
async def list_events(current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await calendar_service.get_events(session, current_user.id)

@router.post("/", response_model=CalendarEventResponse)
async def create_event(data: CalendarEventCreate, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await calendar_service.create_event(session, current_user.id, data)
