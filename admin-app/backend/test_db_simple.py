import sys
sys.path.append('c:/xampp/htdocs/Dossier Admin/custom-frame/react-version/admin-app/backend')

from sqlmodel import Session, select
from app.db.database import engine
from app.models.models import Order
import datetime

print(f"[{datetime.datetime.now()}] Testing DB Connection...")
try:
    with Session(engine) as session:
        count = session.exec(select(Order)).first()
        print(f"[{datetime.datetime.now()}] Success! First order ID: {count.id if count else 'None'}")
except Exception as e:
    print(f"[{datetime.datetime.now()}] Error: {e}")
