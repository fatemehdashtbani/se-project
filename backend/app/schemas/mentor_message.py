from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime

class MentorMessageCreate(BaseModel):
    receiver_id: UUID
    content: str

class MentorMessageResponse(BaseModel):
    id: UUID
    sender_id: UUID
    receiver_id: UUID
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
