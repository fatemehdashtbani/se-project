from datetime import datetime, UTC
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.auth import UserResponse, MeResponse, LoginRequest, RegisterRequest
from app.services import identity
from app.core.config import get_settings

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
settings = get_settings()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, session: AsyncSession = Depends(get_session)):
    return await identity.register_user(session, data)

@router.post("/login")
async def login(data: LoginRequest, session: AsyncSession = Depends(get_session)):
    user = await identity.authenticate_user(session, data.identifier, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Simple login for now, will be replaced by token logic if needed
    return JSONResponse({"message": "Logged in successfully"})

@router.post("/logout")
async def logout():
    return JSONResponse({"message": "Logged out successfully"})

@router.get("/me", response_model=MeResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me/timezone")
async def update_timezone(
    timezone: str,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    current_user.timezone = timezone
    await session.commit()
    return {"message": "Timezone updated successfully", "timezone": timezone}
