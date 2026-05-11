from fastapi.testclient import TestClient
from app.main import app
import json

client = TestClient(app)

# We need a token. We'll bypass auth for this test or use a mock.
# But let's try just the route matching first without a token to see if we get 401/403 (exists) vs 404 (not exists).
print("--- Testing PATCH matching ---")
response = client.patch("/api/v1/admin/orders/6/payment-status?payment_status=confirmé")
print(f"Status: {response.status_code}")
print(f"Body: {response.text}")

print("\n--- Testing GET orders matching ---")
response = client.get("/api/v1/admin/orders")
print(f"Status: {response.status_code}")

print("\n--- Checking all routes in app.routes ---")
for route in app.routes:
    if "payment-status" in route.path:
        print(f"Found: {route.methods} {route.path}")
