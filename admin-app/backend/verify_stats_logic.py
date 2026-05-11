from sqlmodel import Session, create_engine, select, func
from app.api.v1.endpoints.admin.admin import get_stats
from app.models.models import User, Order
from datetime import datetime, timedelta
import json
import os

# Set up the actual database URL for testing
DB_URL = "sqlite:///C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db"
engine = create_engine(DB_URL)

def verify():
    with Session(engine) as session:
        # We need a mock admin user
        admin = session.exec(select(User).where(User.role == "admin")).first()
        if not admin:
            # Create a temporary admin if none exists (just for testing)
            admin = User(email="testadmin@admin.com", hashed_password="...", role="admin", is_superuser=True)
            session.add(admin)
            session.commit()
            session.refresh(admin)

        try:
            # Call get_stats for different periods
            for period in ["day", "week", "month", "year"]:
                print(f"\n--- Testing Period: {period} ---")
                stats = get_stats(period=period, session=session, admin=admin)
                print(json.dumps(stats, indent=2, default=str))
                
                # Assertions
                assert "trends" in stats
                assert len(stats["trends"]["labels"]) == 7
                assert len(stats["trends"]["orders"]) == 7
                assert len(stats["trends"]["revenue"]) == 7
                print(f"Check passed for {period}")

        except Exception as e:
            print(f"Verification failed: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    # Add project root to sys.path
    import sys
    sys.path.append(os.path.join(os.getcwd(), "backend"))
    verify()
