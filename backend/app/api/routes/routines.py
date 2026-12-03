from fastapi import APIRouter, Depends, status
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.routine import RoutineCreate, RoutineUpdate, RoutineResponse
from app.services import routine as routine_service

router = APIRouter(prefix="/api/v1/routines", tags=["routines"])

@router.get("/", response_model=List[RoutineResponse])
async def list_routines(current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await routine_service.get_routines(session, current_user.id)

@router.post("/", response_model=RoutineResponse, status_code=status.HTTP_201_CREATED)
async def create_routine(data: RoutineCreate, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await routine_service.create_routine(session, current_user.id, data)

@router.get("/{routine_id}", response_model=RoutineResponse)
async def get_routine(routine_id: UUID, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await routine_service.get_routine(session, current_user.id, routine_id)

@router.put("/{routine_id}", response_model=RoutineResponse)
async def update_routine(routine_id: UUID, data: RoutineUpdate, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    return await routine_service.update_routine(session, current_user.id, routine_id, data)

@router.delete("/{routine_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_routine(routine_id: UUID, current_user: User = Depends(get_current_user), session: AsyncSession = Depends(get_session)):
    await routine_service.delete_routine(session, current_user.id, routine_id)
