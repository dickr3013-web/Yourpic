import requests
import json

BASE_URL = "http://127.0.0.1:8001/api/v1"

def test_get():
    try:
        # 1. Login
        login_res = requests.post(f"{BASE_URL}/auth/token", data={"username": "admin@admin.com", "password": "admin123456"})
        if login_res.status_code != 200:
            print(f"Login failed: {login_res.text}")
            return
            
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Get frames
        frames_res = requests.get(f"{BASE_URL}/admin/products", headers=headers)
        print(f"Status: {frames_res.status_code}")
        print(f"Body: {frames_res.text}")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_get()
