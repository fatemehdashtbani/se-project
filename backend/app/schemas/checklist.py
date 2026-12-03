from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class ChecklistItemCreate(BaseModel):
    title: str
    is_completed: bool = False

class ChecklistItemResponse(BaseModel):
    id: UUID
    title: str
    is_completed: bool
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
