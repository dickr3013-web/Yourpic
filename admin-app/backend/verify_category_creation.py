
from sqlmodel import Session, create_engine, select
from app.models.models import Category
from app.core.config import settings
import traceback

def test_create_category():
    engine = create_engine(settings.DATABASE_URL)
    with Session(engine) as session:
        try:
            print(f"Attempting to create a test category...")
            new_cat = Category(name="Test Category", description="A test description")
            session.add(new_cat)
            session.commit()
            session.refresh(new_cat)
            print(f"Successfully created category with ID: {new_cat.id}")
            
            # Clean up
            session.delete(new_cat)
            session.commit()
            print("Successfully cleaned up test category.")
        except Exception as e:
            print("Error creating category:")
            traceback.print_exc()

if __name__ == "__main__":
    test_create_category()
