from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.note import NoteCreate, NoteResponse
from app.services import note as note_service

router = APIRouter(prefix="/api/v1/notes", tags=["notes"])

@router.get("/", response_model=List[NoteResponse])
async def list_notes(current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await note_service.get_notes(session, current_user.id)

@router.post("/", response_model=NoteResponse)
async def create_note(data: NoteCreate, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await note_service.create_note(session, current_user.id, data)
