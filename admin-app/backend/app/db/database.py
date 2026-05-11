from sqlmodel import create_engine, Session, SQLModel
from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL, 
    echo=True, 
    connect_args={"check_same_thread": False} # Needed for SQLite
)

# Import all models here for SQLModel to register them in metadata
from app.models.models import User, Category, Frame, FrameImage, Order, OrderItem, ClientPhoto, Project, ProjectPhoto, Product, DeliveryZone, Payment, Review, Notification, SiteSettings

def init_db():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
