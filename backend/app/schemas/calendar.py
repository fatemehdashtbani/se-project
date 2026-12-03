from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class CalendarEventCreate(BaseModel):
    title: str
    start_time: datetime
    end_time: datetime
    description: Optional[str] = None

class CalendarEventResponse(BaseModel):
    id: UUID
    title: str
    start_time: datetime
    end_time: datetime
    description: Optional[str] = None
    user_id: UUID

    model_config = ConfigDict(from_attributes=True)
