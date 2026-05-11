from sqlmodel import Session, select, create_engine
from app.models.models import Category, Frame, FrameImage, User, SiteSettings
from app.core.security import get_password_hash
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)

def seed():
    # Suppression et recréation des tables pour assurer le nouveau schéma
    from sqlmodel import SQLModel
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        # 1. Création de l'admin par défaut
        admin = session.exec(select(User).where(User.email == "admin@yourpic.com")).first()
        if not admin:
            admin = User(
                email="admin@yourpic.com",
                full_name="Administrateur",
                hashed_password=get_password_hash("Admin2026!"),
                is_superuser=True,
                role="admin"
            )
            session.add(admin)

        # 2. Catégories
        cats = [
            Category(name="Classique", description="Cadres en bois traditionnels"),
            Category(name="Moderne", description="Designs épurés et minimalistes"),
            Category(name="Premium", description="Finitions luxe et matériaux précieux")
        ]
        for cat in cats:
            existing = session.exec(select(Category).where(Category.name == cat.name)).first()
            if not existing:
                session.add(cat)
        session.commit()

        # Récupération des IDs
        cat_classique = session.exec(select(Category).where(Category.name == "Classique")).first()
        cat_moderne = session.exec(select(Category).where(Category.name == "Moderne")).first()

        # 3. Cadres (Frames)
        frames = [
            Frame(name="Bois Chêne", description="Cadre en bois de chêne massif", price=15000, slots_count=1, category_id=cat_classique.id, stock_quantity=50),
            Frame(name="Noir Mat", description="Aluminium noir mat élégant", price=12000, slots_count=1, category_id=cat_moderne.id, stock_quantity=100),
            Frame(name="Trio Familial", description="Cadre bois pour 3 photos", price=25000, slots_count=3, category_id=cat_classique.id, stock_quantity=20),
        ]
        for frame in frames:
            existing = session.exec(select(Frame).where(Frame.name == frame.name)).first()
            if not existing:
                session.add(frame)
        session.commit()

        # 4. Paramètres du site
        settings_db = session.exec(select(SiteSettings)).first()
        if not settings_db:
            settings_db = SiteSettings(
                site_name="yourpic",
                contact_email="contact@yourpic.com",
                contact_phone="+237 600 000 000",
                contact_address="Douala, Cameroun"
            )
            session.add(settings_db)
        
        session.commit()
        print("Database seeded successfully!")

if __name__ == "__main__":
    seed()
