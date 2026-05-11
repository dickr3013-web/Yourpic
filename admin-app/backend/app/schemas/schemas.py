from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Auth schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    refresh_token: Optional[str] = None
    user: Optional["UserOut"] = None

class TokenPayload(BaseModel):
    sub: Optional[int] = None

class UserGoogleAuth(BaseModel):
    id_token: str

# User schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    phone_number: Optional[str] = None

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    unique_code: Optional[str] = None
    is_active: bool
    is_superuser: bool
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# Project schemas
class ProjectPhotoOut(BaseModel):
    id: int
    file_path: str
    quality_score: Optional[float] = None
    quality_label: Optional[str] = None
    position: int

    class Config:
        from_attributes = True

class ProjectCreate(BaseModel):
    name: str
    type: str
    model_id: Optional[int] = None

class ProjectOut(BaseModel):
    id: int
    name: str
    type: str
    model_id: Optional[int] = None
    status: str
    created_at: datetime
    photos: List[ProjectPhotoOut] = []

    class Config:
        from_attributes = True

# Price schemas
class PriceRuleOut(BaseModel):
    id: int
    product_type: str
    format: str
    base_price: float
    extra_page_price: float
    is_active: bool

    class Config:
        from_attributes = True

# Order schemas
class OrderCreate(BaseModel):
    project_id: int
    payment_method: str
    payment_status: Optional[str] = "en attente" # en attente, confirmé
    delivery_zone: Optional[str] = None

class OrderItemOut(BaseModel):
    id: int
    frame_id: int
    quantity: int
    price_at_purchase: float
    frame: Optional["FrameOut"] = None

    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    order_code: str
    created_at: datetime
    status: str
    payment_status: str
    total_amount: float
    user_id: int
    payment_method: Optional[str] = None
    delivery_zone: Optional[str] = None
    user: Optional["UserOut"] = None

    class Config:
        from_attributes = True

class OrderDetailOut(OrderOut):
    items: List[OrderItemOut] = []

# Product schemas
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category: str
    image_url: Optional[str] = None
    is_active: bool = True

class ProductCreate(ProductBase):
    pass

class ProductOut(ProductBase):
    id: int

    class Config:
        from_attributes = True

# Category schemas
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: bool = True

class CategoryCreate(CategoryBase):
    pass

class CategoryOut(CategoryBase):
    id: int

    class Config:
        from_attributes = True

# Frame schemas (for Catalog management)
class FrameBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    slots_count: int = 1
    category_id: int
    substitution_photo_url: Optional[str] = None
    simulation_urls: Optional[str] = None
    is_active: bool = True

class FrameCreate(FrameBase):
    pass

class FrameOut(FrameBase):
    id: int

    class Config:
        from_attributes = True

# Delivery Zone schemas
class DeliveryZoneBase(BaseModel):
    name: str
    city: str
    fee: float
    is_active: bool = True

class DeliveryZoneCreate(DeliveryZoneBase):
    pass

class DeliveryZoneOut(DeliveryZoneBase):
    id: int

    class Config:
        from_attributes = True

# Site Settings schemas
class SiteSettingsBase(BaseModel):
    site_name: str
    contact_email: str
    contact_phone: str
    contact_address: str
    logo_url: Optional[str] = None
    favicon_url: Optional[str] = None
    is_maintenance_mode: bool = False

class SiteSettingsCreate(SiteSettingsBase):
    pass

class SiteSettingsOut(SiteSettingsBase):
    id: int

    class Config:
        from_attributes = True
