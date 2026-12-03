from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class MentorApplicationCreate(BaseModel):
    bio: str
    expertise: str
    years_of_experience: int = 0

class MentorApplicationResponse(BaseModel):
    id: UUID
    user_id: UUID
    bio: str
    expertise: str
    years_of_experience: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
