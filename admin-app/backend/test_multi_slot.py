import requests
import json
import os

BASE_URL = "http://localhost:8001/api/v1"

def test_multi_slot():
    # 1. Login
    print("Logging in...")
    login_res = requests.post(f"{BASE_URL}/auth/token", data={"username": "admin@admin.com", "password": "admin123456"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Get category
    cat_res = requests.get(f"{BASE_URL}/admin/categories", headers=headers)
    cat_id = cat_res.json()[0]["id"]

    # 3. Create Frame with multiple simulation URLs
    print("Creating frame with multi-slot simulation...")
    sim_urls = ["/uploads/sim1.jpg", "/uploads/sim2.jpg"]
    frame_data = {
        "name": "Multi-Slot Frame Test",
        "description": "A test for multi-slot simulation",
        "price": 25000,
        "slots_count": 5,
        "category_id": cat_id,
        "simulation_urls": json.dumps(sim_urls)
    }
    
    res = requests.post(f"{BASE_URL}/admin/products", headers=headers, json=frame_data)
    if res.status_code == 200:
        print(f"Frame created successfully: {res.json()}")
        created_frame = res.json()
        saved_urls = json.loads(created_frame["simulation_urls"])
        print(f"Saved simulation URLs: {saved_urls}")
        if saved_urls == sim_urls:
            print("VERIFICATION SUCCESS: Simulation URLs match!")
        else:
            print(f"VERIFICATION FAILURE: Expected {sim_urls}, got {saved_urls}")
    else:
        print(f"Failed to create frame: {res.status_code} - {res.text}")

if __name__ == "__main__":
    test_multi_slot()
