
import requests
import json

BASE_URL = "http://localhost:8001/api/v1"

def test_catalog():
    # 1. Login to get token
    print("Logging in...")
    login_res = requests.post(
        f"{BASE_URL}/auth/token",
        data={"username": "admin@admin.com", "password": "admin123456"}
    )
    if login_res.status_code != 200:
        print(f"Login failed: {login_res.text}")
        return
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Login successful.")

    # 2. Create Category
    print("\nCreating category...")
    cat_data = {"name": "Test Category", "description": "A test description"}
    cat_res = requests.post(f"{BASE_URL}/admin/categories", json=cat_data, headers=headers)
    if cat_res.status_code != 200:
        print(f"Category creation failed: {cat_res.text}")
        return
    category_id = cat_res.json()["id"]
    print(f"Category created: {cat_res.json()}")

    # 3. List Categories
    print("\nListing categories...")
    list_cat_res = requests.get(f"{BASE_URL}/admin/categories", headers=headers)
    print(f"Categories: {list_cat_res.json()}")

    # 4. Create Frame (Product)
    print("\nCreating frame...")
    frame_data = {
        "name": "Test Frame",
        "description": "A test frame description",
        "price": 12500,
        "slots_count": 3,
        "category_id": category_id,
        "substitution_photo_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2"
    }
    frame_res = requests.post(f"{BASE_URL}/admin/products", json=frame_data, headers=headers)
    if frame_res.status_code != 200:
        print(f"Frame creation failed: {frame_res.text}")
        return
    print(f"Frame created: {frame_res.json()}")

    # 5. List Frames
    print("\nListing frames...")
    list_frame_res = requests.get(f"{BASE_URL}/admin/products", headers=headers)
    print(f"Frames: {list_frame_res.json()}")

if __name__ == "__main__":
    test_catalog()
