from datetime import datetime
from typing import List, Optional
from sqlmodel import Field, Relationship, SQLModel

# --- 1. Utilisateurs & Authentification ---

class UserBase(SQLModel):
    email: str = Field(index=True, unique=True)
    full_name: Optional[str] = None
    phone_number: Optional[str] = Field(default=None, index=True)
    unique_code: Optional[str] = Field(default=None, index=True, unique=True) # e.g. FRAME-XXXXXX
    is_active: bool = True
    is_superuser: bool = False
    role: str = "client" # client, admin
    created_at: datetime = Field(default_factory=datetime.utcnow)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    orders: List["Order"] = Relationship(back_populates="user")
    reviews: List["Review"] = Relationship(back_populates="user")
    projects: List["Project"] = Relationship(back_populates="user")
    notifications: List["Notification"] = Relationship(back_populates="user")

# --- 2. Catalogue (Produits & Catégories) ---

class Category(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    description: Optional[str] = None
    is_active: bool = True
    frames: List["Frame"] = Relationship(back_populates="category")

class FrameBase(SQLModel):
    name: str = Field(index=True)
    description: Optional[str] = None
    price: float
    slots_count: int = 1 # Nombre d'emplacements photos
    stock_quantity: int = 0
    is_active: bool = True
    dimensions: Optional[str] = None
    materials: Optional[str] = None
    substitution_photo_url: Optional[str] = None
    simulation_urls: Optional[str] = None # JSON string for multiple simulation photos
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Frame(FrameBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    category_id: int = Field(foreign_key="category.id")
    category: Category = Relationship(back_populates="frames")
    
    images: List["FrameImage"] = Relationship(back_populates="frame")
    order_items: List["OrderItem"] = Relationship(back_populates="frame")

class FrameImage(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    frame_id: int = Field(foreign_key="frame.id")
    url: str
    is_placeholder: bool = False # Utilisé pour la simulation
    frame: Frame = Relationship(back_populates="images")

# --- 3. Commandes & Projets ---

class OrderBase(SQLModel):
    order_code: str = Field(index=True, unique=True)
    total_amount: float
    discount_amount: float = 0.0
    status: str = "en cours" # en cours, livrée, annulée
    payment_status: str = "en attente" # en attente, confirmé, échoué
    payment_method: str # MTN, Orange, Especes
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Order(OrderBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    user: User = Relationship(back_populates="orders")
    
    items: List["OrderItem"] = Relationship(back_populates="order")
    payments: List["Payment"] = Relationship(back_populates="order")

class OrderItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="order.id")
    frame_id: int = Field(foreign_key="frame.id")
    quantity: int = 1
    price_at_purchase: float
    
    # Photos uploadées par le client pour cet item
    client_photos: List["ClientPhoto"] = Relationship(back_populates="order_item")
    order: Order = Relationship(back_populates="items")
    frame: "Frame" = Relationship(back_populates="order_items")

class ClientPhoto(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    order_item_id: int = Field(foreign_key="orderitem.id")
    file_path: str # Chemin vers S3 ou stockage local
    position: int # Index de l'emplacement dans le cadre
    order_item: OrderItem = Relationship(back_populates="client_photos")

class Project(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    frame_id: int = Field(foreign_key="frame.id")
    name: str = "Nouveau Projet"
    data: str # JSON string storing simulation state (offsets, rotations, filters)
    status: str = "draft" # draft, ordered
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: User = Relationship(back_populates="projects")
    photos: List["ProjectPhoto"] = Relationship(back_populates="project")

class ProjectPhoto(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    project_id: int = Field(foreign_key="project.id")
    file_path: str
    position: int
    project: Project = Relationship(back_populates="photos")

# Small stubs for models mentioned in admin.py but missing in the simplified Step 907 view
class Product(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    description: Optional[str] = None
    price: float
    category: str # album, cadre, tirage
    image_url: Optional[str] = None
    is_active: bool = True

class DeliveryZone(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    city: str
    fee: float
    is_active: bool = True

# --- 4. Paiements & Tracking ---

class Payment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="order.id")
    transaction_id: str = Field(index=True, unique=True)
    amount: float
    method: str # MTN, Orange, Especes
    status: str # confirmé, en cours, échoué
    created_at: datetime = Field(default_factory=datetime.utcnow)
    order: Order = Relationship(back_populates="payments")

class Review(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    frame_id: int = Field(foreign_key="frame.id")
    rating: int # 1-5
    comment: Optional[str] = None
    is_moderated: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    user: User = Relationship(back_populates="reviews")

class SiteSettings(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    site_name: str = "yourpic"
    contact_email: str
    contact_phone: str
    contact_address: str
    logo_url: Optional[str] = None
    favicon_url: Optional[str] = None
    is_maintenance_mode: bool = False

class Notification(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    title: str
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    user: User = Relationship(back_populates="notifications")
