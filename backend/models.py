from typing import List, Optional, Dict, Any
from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship, Column, JSON
import uuid
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

class User(SQLModel, table=True):
    __tablename__ = "users"
    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(PG_UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4),
    )
    email: Optional[str] = Field(default=None, unique=True, index=True)
    phone: Optional[str] = Field(default=None, unique=True, index=True)
    password_hash: Optional[str] = Field(default=None)
    full_name: Optional[str] = Field(default=None)
    google_id: Optional[str] = Field(default=None)
    role: str = Field(default="client") # admin, operator, super_admin, client
    is_active: bool = Field(default=True)
    banned: bool = Field(default=False)
    identifier_code: Optional[str] = Field(default=None, unique=True, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

    projects: List["Project"] = Relationship(back_populates="user")
    orders: List["Order"] = Relationship(back_populates="user")
    notifications: List["Notification"] = Relationship(back_populates="user")

class Category(SQLModel, table=True):
    __tablename__ = "categories"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    type: str = Field(description="frame or album")
    description: Optional[str] = None
    is_active: bool = Field(default=True)

    products: List["Product"] = Relationship(back_populates="category")

class Product(SQLModel, table=True):
    __tablename__ = "products"
    id: Optional[int] = Field(default=None, primary_key=True)
    category_id: Optional[int] = Field(default=None, foreign_key="categories.id")
    name: str
    description: Optional[str] = None
    base_price: float
    product_type: str # 'album', 'frame', 'print'
    image_url: Optional[str] = None
    template_image: Optional[str] = None # Path to the empty frame/album template
    attributes: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    active: bool = Field(default=True)

    category: Optional[Category] = Relationship(back_populates="products")
    models: List["ProductModel"] = Relationship(back_populates="product")
    projects: List["Project"] = Relationship(back_populates="product")

class ProductModel(SQLModel, table=True):
    __tablename__ = "product_models"
    id: Optional[int] = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="products.id")
    name: str
    price_adjustment: float = Field(default=0.0)
    attributes: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))

    product: Product = Relationship(back_populates="models")
    projects: List["Project"] = Relationship(back_populates="model")

class Project(SQLModel, table=True):
    __tablename__ = "projects"
    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(PG_UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4),
    )
    user_id: uuid.UUID = Field(foreign_key="users.id")
    product_id: int = Field(foreign_key="products.id")
    model_id: Optional[int] = Field(default=None, foreign_key="product_models.id")
    name: Optional[str] = None
    status: str = Field(default="draft") # draft, pending_payment, paid, etc.
    photos: List[Dict[str, Any]] = Field(default=[], sa_column=Column(JSON))
    options: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    preview_image: Optional[str] = None # Path to the generated simulation
    total_price: float = Field(default=0.0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

    user: User = Relationship(back_populates="projects")
    product: Product = Relationship(back_populates="projects")
    model: Optional[ProductModel] = Relationship(back_populates="projects")
    order: Optional["Order"] = Relationship(back_populates="project")

class ShippingZone(SQLModel, table=True):
    __tablename__ = "shipping_zones"
    id: Optional[int] = Field(default=None, primary_key=True)
    zone_name: str
    fee: float

    orders: List["Order"] = Relationship(back_populates="shipping_zone")
    delivery_persons: List["DeliveryPerson"] = Relationship(back_populates="zone")

class DeliveryPerson(SQLModel, table=True):
    __tablename__ = "delivery_persons"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    phone: str
    zone_id: Optional[int] = Field(default=None, foreign_key="shipping_zones.id")

    zone: Optional[ShippingZone] = Relationship(back_populates="delivery_persons")
    orders: List["Order"] = Relationship(back_populates="delivery_person")

class Order(SQLModel, table=True):
    __tablename__ = "orders"
    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(PG_UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4),
    )
    user_id: uuid.UUID = Field(foreign_key="users.id")
    project_id: uuid.UUID = Field(foreign_key="projects.id")
    order_status: str = Field(default="pending") # en cours, impression, pret, livraison, livre
    payment_status: str = Field(default="unpaid")
    order_code: Optional[str] = Field(default=None, index=True, unique=True)
    print_status: str = Field(default="pending")
    total: float
    shipping_address: str
    shipping_zone_id: Optional[int] = Field(default=None, foreign_key="shipping_zones.id")
    delivery_person_id: Optional[int] = Field(default=None, foreign_key="delivery_persons.id")
    delivered_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    user: User = Relationship(back_populates="orders")
    project: Project = Relationship(back_populates="order")
    shipping_zone: Optional[ShippingZone] = Relationship(back_populates="orders")
    delivery_person: Optional[DeliveryPerson] = Relationship(back_populates="orders")
    payments: List["Payment"] = Relationship(back_populates="order")

class Payment(SQLModel, table=True):
    __tablename__ = "payments"
    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(PG_UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4),
    )
    order_id: uuid.UUID = Field(foreign_key="orders.id")
    method: str # 'mobile_money', 'card', 'cod'
    transaction_id: Optional[str] = None
    amount: float
    status: str # pending, completed, failed
    created_at: datetime = Field(default_factory=datetime.utcnow)

    order: Order = Relationship(back_populates="payments")

class OtpCode(SQLModel, table=True):
    __tablename__ = "otp_codes"
    id: Optional[int] = Field(default=None, primary_key=True)
    phone: str
    code: str
    expires_at: datetime
    used: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
class Notification(SQLModel, table=True):
    __tablename__ = "notifications"
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="users.id")
    title: str
    message: str
    type: str = Field(default="info")
    read: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    user: User = Relationship(back_populates="notifications")
