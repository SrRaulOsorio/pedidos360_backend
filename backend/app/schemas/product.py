from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class ProductCreate(BaseModel):
    category_id: int
    name: str
    sku: str
    price: Decimal = Field(ge=0)
    stock: int = Field(ge=0)
    is_active: bool = True


class ProductResponse(BaseModel):
    id: int
    category_id: int
    name: str
    sku: str
    price: Decimal
    stock: int
    is_active: bool
    created_at: datetime | None = None

    class Config:
        from_attributes = True
