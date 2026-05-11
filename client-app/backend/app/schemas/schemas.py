from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# --- Auth Schemas ---

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    phone_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserOut(UserBase):
    id: int
    unique_code: Optional[str] = None
    is_active: bool
    is_superuser: bool
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    refresh_token: Optional[str] = None
    user: Optional[UserOut] = None

class TokenPayload(BaseModel):
    sub: Optional[int] = None

class UserGoogleAuth(BaseModel):
    id_token: str

# --- Category & Frame Schemas ---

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

class FrameImageBase(BaseModel):
    url: str
    is_placeholder: bool = False

class FrameImageOut(FrameImageBase):
    id: int
    frame_id: int

    class Config:
        from_attributes = True

class FrameBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    slots_count: int = 1
    stock_quantity: int = 0
    is_active: bool = True
    dimensions: Optional[str] = None
    materials: Optional[str] = None
    substitution_photo_url: Optional[str] = None
    simulation_urls: Optional[str] = None

class FrameCreate(FrameBase):
    category_id: int

class FrameOut(FrameBase):
    id: int
    category_id: int
    images: List[FrameImageOut] = []

    class Config:
        from_attributes = True

# --- Promo & Review Schemas ---

class PromoCodeBase(BaseModel):
    code: str
    discount_percent: Optional[float] = None
    discount_amount: Optional[float] = None
    min_order_amount: float = 0.0
    valid_until: Optional[datetime] = None
    usage_limit: Optional[int] = None

class PromoCodeOut(PromoCodeBase):
    id: int
    used_count: int
    is_active: bool

    class Config:
        from_attributes = True

class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    frame_id: int

class ReviewOut(ReviewBase):
    id: int
    user_id: int
    frame_id: int
    is_moderated: bool
    created_at: datetime
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True

# --- Order & Payment Schemas ---

class ClientPhotoBase(BaseModel):
    file_path: str
    position: int

class ClientPhotoOut(ClientPhotoBase):
    id: int

    class Config:
        from_attributes = True

class OrderItemOut(BaseModel):
    id: int
    frame_id: int
    quantity: int
    price_at_purchase: float
    client_photos: List[ClientPhotoOut] = []
    frame: Optional[FrameOut] = None

    class Config:
        from_attributes = True

class ProjectPhotoBase(BaseModel):
    file_path: str
    position: int

class ProjectPhotoOut(ProjectPhotoBase):
    id: int

    class Config:
        from_attributes = True

class ProjectBase(BaseModel):
    name: Optional[str] = None
    frame_id: int
    data: Optional[str] = "{}"
    status: str = "draft"

class ProjectCreate(ProjectBase):
    pass

class ProjectOut(ProjectBase):
    id: int
    user_id: int
    created_at: datetime
    photos: List[ProjectPhotoOut] = []

    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    order_code: str
    total_amount: float
    discount_amount: float
    status: str
    payment_status: str
    payment_method: str
    created_at: datetime
    items: List[OrderItemOut] = []

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[dict] # {frame_id, quantity, photos: [{file_path, position}]}
    payment_method: str # MTN, Orange, Especes
    payer: Optional[str] = None # Phone number for Mobile Money
    promo_code: Optional[str] = None

class PaymentOut(BaseModel):
    id: int
    transaction_id: str
    amount: float
    method: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Site Settings Schemas ---

class SiteSettingsBase(BaseModel):
    site_name: str
    contact_email: str
    contact_phone: str
    contact_address: str
    logo_url: Optional[str] = None
    favicon_url: Optional[str] = None
    is_maintenance_mode: bool = False

class SiteSettingsOut(SiteSettingsBase):
    id: int

    class Config:
        from_attributes = True

class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
