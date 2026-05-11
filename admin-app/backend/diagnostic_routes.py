import os
import sys
from fastapi.testclient import TestClient

# Add current directory to sys.path to import app
sys.path.append(os.getcwd())

from app.main import app

def list_routes():
    print("--- Listing All Registered Routes ---")
    for route in app.routes:
        methods = getattr(route, "methods", None)
        path = getattr(route, "path", None)
        name = getattr(route, "name", None)
        
        # Handle Mount objects (like static files)
        if hasattr(route, "app") and not methods:
            print(f"MOUNT: {path} -> {route.name}")
            continue
            
        print(f"ROUTE: {methods} {path} (Name: {name})")
    print("-------------------------------------\n")

def test_endpoint(path):
    client = TestClient(app)
    print(f"Testing GET {path}...")
    try:
        response = client.get(path)
        print(f"Status Code: {response.status_code}")
        print(f"Response Body: {response.text[:200]}")
    except Exception as e:
        print(f"Error testing endpoint: {e}")
    print("-" * 40)

if __name__ == "__main__":
    list_routes()
    test_endpoint("/api/v1/admin/categories")
    test_endpoint("/api/v1/admin/products")
    test_endpoint("/api/v1/auth/token") # Check if auth router is working
