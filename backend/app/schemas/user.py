from datetime import datetime

from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str
    is_active: bool


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "cliente"
    is_active: bool = True


class UserResponse(UserBase):
    id: int
    created_at: datetime | None = None

    class Config:
        from_attributes = True
