from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class FeedbackCreate(BaseModel):
    task_id: int
    label: str
    comment: Optional[str] = ""


class FeedbackResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: Optional[int] = None
    task_id: Optional[int] = None
    label: str
    comment: Optional[str] = None
    created_at: Optional[datetime] = None
