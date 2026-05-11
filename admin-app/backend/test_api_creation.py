import requests
import json

# Replace with a valid admin token from your local storage or DB
# For simulation, we can also use a direct Session test but this tests the API layer
BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_api_category_creation():
    # 1. Login to get token (using credentials from verify_db.py)
    login_data = {"username": "admin@framestore.com", "password": "admin@123"}
    try:
        response = requests.post(f"{BASE_URL}/auth/token", data=login_data)
        response.raise_for_status()
        token = response.json()["access_token"]
        print("Successfully logged in.")
        
        # 2. Try to create category
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        cat_data = {"name": "Test API Category", "description": "Created via script"}
        
        print(f"Sending POST to {BASE_URL}/admin/categories...")
        response = requests.post(f"{BASE_URL}/admin/categories", headers=headers, json=cat_data)
        
        if response.status_code == 200:
            print("Successfully created category via API!")
            print(response.json())
        else:
            print(f"Failed with status {response.status_code}")
            print(f"Error detail: {response.text}")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_api_category_creation()
