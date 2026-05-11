import sys
import os

# Add relevant paths to sys.path
sys.path.append(os.path.abspath(r"C:\xampp\htdocs\Dossier Admin\custom-frame\react-version\admin-app\backend"))

from app.api.v1.endpoints.admin.admin import get_stats
from sqlmodel import Session, create_engine
from app.core.config import settings
from unittest.mock import MagicMock

# Force DATABASE_URL if needed (though config should have it)
# settings.DATABASE_URL = "sqlite:///C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db"

engine = create_engine(settings.DATABASE_URL)

def test_stats():
    with Session(engine) as session:
        print(f"Testing stats with DATABASE_URL: {settings.DATABASE_URL}")
        
        # Test 'all' period
        try:
            stats_all = get_stats(period="all", session=session, admin=MagicMock())
            print("\nStats (period=all):")
            print(f"  Revenue: {stats_all['revenue']}")
            print(f"  Orders Count: {stats_all['orders_count']}")
            print(f"  Total Clients: {stats_all['total_clients']}")
            print(f"  Trend labels (first 5): {stats_all['trends']['labels'][:5]}")
            print(f"  Trend revenue (some): {any(v > 0 for v in stats_all['trends']['revenue'])}")
            
            # Test 'day' period
            stats_day = get_stats(period="day", session=session, admin=MagicMock())
            print("\nStats (period=day):")
            print(f"  Revenue: {stats_day['revenue']}")
            
        except Exception as e:
            print(f"Error calling get_stats: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_stats()
