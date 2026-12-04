from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class DeviceCreate(BaseModel):
    name: str
    location: str
    status: str = "online"
    lat: Optional[float] = None
    lng: Optional[float] = None
    stream_url: Optional[str] = None


class DeviceUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    stream_url: Optional[str] = None


class DeviceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
    name: str
    location: str
    status: str
    lat: Optional[float] = None
    lng: Optional[float] = None
    stream_url: Optional[str] = None
    lastActive: Optional[datetime] = Field(default=None, validation_alias="last_active")
