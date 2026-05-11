from sqlmodel import Session, create_engine, select
from app.models.models import User
from app.core.security import get_password_hash
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)

def create_admin():
    with Session(engine) as session:
        # Check if admin already exists
        admin_email = "admin@admin.com"
        admin = session.exec(select(User).where(User.email == admin_email)).first()
        
        if admin:
            print(f"Admin already exists: {admin_email}")
            return
        
        admin_user = User(
            email=admin_email,
            hashed_password=get_password_hash("admin123456"),
            full_name="Administrator",
            is_superuser=True,
            is_active=True,
            role="admin"
        )
        session.add(admin_user)
        session.commit()
        print(f"Admin created successfully: {admin_email} / admin123456")

if __name__ == "__main__":
    create_admin()
