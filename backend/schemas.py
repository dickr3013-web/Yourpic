import uuid
from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: uuid.UUID
    role: str
    is_active: bool
    banned: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str
    user: UserResponse

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: bool = True

class CategoryCreate(CategoryBase):
    type: str # 'frame' or 'album'

class CategoryResponse(CategoryBase):
    id: int
    type: str

    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    base_price: float
    product_type: str
    category_id: Optional[int] = None
    image_url: Optional[str] = None
    template_image: Optional[str] = None
    attributes: dict = {}
    active: bool = True

class ProductResponse(ProductBase):
    id: int
    class Config:
        from_attributes = True

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[float] = None
    category_id: Optional[int] = None
    image_url: Optional[str] = None
    template_image: Optional[str] = None
    attributes: Optional[dict] = None
    active: Optional[bool] = None

class ProjectCreate(BaseModel):
    product_id: int
    model_id: Optional[int] = None

class ProjectResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    product_id: int
    model_id: Optional[int] = None
    status: str
    photos: List[dict] = []
    options: dict = {}
    preview_image: Optional[str] = None
    total_price: float
    created_at: datetime
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    project_id: uuid.UUID
    total_amount: float
    shipping_address: str
    shipping_zone_id: int
    payment_method: str # mobile_money, card, cod

