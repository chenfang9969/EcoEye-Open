from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr


class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    role: str
    created_at: Optional[datetime] = None


class AdminUserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: str = "user"


class UserRoleUpdate(BaseModel):
    role: str
