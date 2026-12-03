from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID

class MentorProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    bio: Optional[str] = None
    expertise: Optional[str] = None
    years_of_experience: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)
