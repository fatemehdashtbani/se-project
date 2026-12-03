from fastapi import APIRouter, Depends, HTTPException
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user, require_role
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.mentor import MentorApplicationCreate, MentorApplicationResponse
from app.services import mentor as mentor_service

router = APIRouter(prefix="/api/v1/mentor-applications", tags=["mentor-applications"])
admin_router = APIRouter(prefix="/api/v1/admin/mentor-applications", tags=["admin-mentor-applications"])

@router.post("/", response_model=MentorApplicationResponse)
async def apply(
    data: MentorApplicationCreate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    return await mentor_service.create_application(session, current_user.id, data)

@admin_router.get("/", response_model=List[MentorApplicationResponse])
async def list_apps(
    current_user: User = Depends(require_role("admin")),
    session: AsyncSession = Depends(get_session)
):
    return await mentor_service.get_applications(session)

@admin_router.put("/{app_id}/status")
async def update_app_status(
    app_id: UUID,
    status: str,
    current_user: User = Depends(require_role("admin")),
    session: AsyncSession = Depends(get_session)
):
    app_obj = await mentor_service.update_status(session, app_id, status)
    if not app_obj:
        raise HTTPException(status_code=404, detail="Application not found")
    return app_obj
