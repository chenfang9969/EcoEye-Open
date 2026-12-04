from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict


class FeedbackBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: Optional[int] = None
    label: str
    comment: Optional[str] = None
    created_at: Optional[datetime] = None


class PredictionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    result_json: Dict[str, Any]
    created_at: Optional[datetime] = None


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    device_id: Optional[int] = None
    file_url: str
    task_type: str = "image"
    status: str
    category: Optional[str] = None
    label: Optional[str] = None
    confidence: Optional[float] = None
    model_version: Optional[str] = None
    result_url: Optional[str] = None
    created_at: Optional[datetime] = None


class TaskDetailResponse(TaskResponse):
    results: List[PredictionOut] = []
    feedbacks: List[FeedbackBrief] = []


class PredictionCallback(BaseModel):
    result_json: Dict[str, Any]
    result_url: Optional[str] = None
    category: Optional[str] = None
    label: Optional[str] = None
    confidence: Optional[float] = None
    model_version: Optional[str] = None
