from sqlmodel import Session, select
from backend.database import engine, create_db_and_tables
from backend.models import Product, ProductModel, ShippingZone
import json

def seed():
    create_db_and_tables()
    with Session(engine) as session:
        # Check if products already exist
        existing_products = session.exec(select(Product)).all()
        if existing_products:
            print("Database already has products. Skipping seed.")
            return

        print("Seeding initial data...")
        
        # 1. Products
        album = Product(
            name="Album Photo",
            description="Un livre de souvenirs élégant et durable.",
            product_type="album",
            base_price=15000,
            active=True
        )
        cadre = Product(
            name="Cadre Photo",
            description="Sublimez vos murs avec nos cadres premium.",
            product_type="frame",
            base_price=5000,
            active=True
        )
        
        session.add(album)
        session.add(cadre)
        session.commit()
        session.refresh(album)
        session.refresh(cadre)

        # 2. Product Models
        models = [
            ProductModel(
                product_id=album.id,
                name="Album Carré 20x20",
                slots_count=20,
                price_adjustment=0,
                attributes={"dimensions": "20x20cm", "pages": 20},
                substitution_photo_url="https://via.placeholder.com/400x400?text=Album+20x20"
            ),
            ProductModel(
                product_id=album.id,
                name="Album Prestige 30x30",
                slots_count=40,
                price_adjustment=10000,
                attributes={"dimensions": "30x30cm", "pages": 40},
                substitution_photo_url="https://via.placeholder.com/600x600?text=Album+Prestige"
            ),
            ProductModel(
                product_id=cadre.id,
                name="Cadre Standard A4",
                slots_count=1,
                price_adjustment=0,
                attributes={"dimensions": "21x29.7cm", "material": "Bois"},
                substitution_photo_url="https://via.placeholder.com/400x600?text=Cadre+A4"
            )
        ]
        
        for m in models:
            session.add(m)
        
        # 3. Shipping Zones
        zones = [
            ShippingZone(zone_name="Douala", fee=1000),
            ShippingZone(zone_name="Yaoundé", fee=2000),
            ShippingZone(zone_name="Autre ville", fee=5000)
        ]
        for z in zones:
            session.add(z)
            
        session.commit()
        print("Seed completed successfully!")

if __name__ == "__main__":
    seed()
