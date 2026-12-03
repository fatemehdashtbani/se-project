from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class MentorProgramCreate(BaseModel):
    title: str
    description: Optional[str] = None
    user_id: UUID

class MentorProgramResponse(BaseModel):
    id: UUID
    title: str
    description: Optional[str] = None
    user_id: UUID
    mentor_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
