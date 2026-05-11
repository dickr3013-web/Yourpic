import requests
import json

# Try to get the admin token (we might need to auth first)
def get_token():
    url = "http://127.0.0.1:8000/api/v1/auth/token"
    # Try a default superadmin or known admin if there is one
    data = {"username": "admin@custom-frame.com", "password": "password123"}
    try:
        r = requests.post(url, data=data)
        if r.status_code == 200:
            return r.json().get('access_token')
    except:
        pass
    return None

print("Checking JSON payload from backend /stats")
try:
    # Let's bypass auth locally using test_get script concept or just use the local SQLite db directly to dump JSON
    import sys
    sys.path.append('c:/xampp/htdocs/Dossier Admin/custom-frame/react-version/admin-app/backend')
    from fastapi.testclient import TestClient
    from app.main import app
    from app.api.v1.endpoints.admin.admin import get_stats
    from app.models.models import User
    from sqlmodel import Session
    from app.db.database import engine

    with Session(engine) as session:
        admin_user = session.query(User).filter(User.role == "admin").first()
        if not admin_user:
            admin_user = session.query(User).filter(User.role == "superadmin").first()
            
        print(f"Using Admin user: {admin_user.email if admin_user else 'None'}")
        
        # Test directly
        stats = get_stats(period="month", session=session, admin=admin_user)
        print("\n--- JSON OUTPUT ---")
        print(json.dumps(stats, indent=2))
except Exception as e:
    print(f"Error: {e}")
