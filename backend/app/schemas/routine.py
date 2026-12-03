from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class RoutineCreate(BaseModel):
    title: str
    description: Optional[str] = None

class RoutineUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None

class RoutineResponse(BaseModel):
    id: UUID
    title: str
    description: Optional[str] = None
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
