import requests
import json

BASE_URL = "http://127.0.0.1:8001/api/v1"

def test_put():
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
        if frames_res.status_code != 200:
            print(f"Get frames failed: {frames_res.text}")
            return
            
        frames = frames_res.json()
        if not frames:
            print("No frames found to test PUT")
            return
        
        frame = frames[0]
        frame_id = frame["id"]
        print(f"Testing PUT on frame ID: {frame_id}")

        # 3. Try PUT
        # Prepare payload: stringify simulation_urls if it's an array
        payload = {k: v for k, v in frame.items() if k != "id"}
        if "simulation_urls" in payload and isinstance(payload["simulation_urls"], list):
            payload["simulation_urls"] = json.dumps(payload["simulation_urls"])
        
        url = f"{BASE_URL}/admin/products/{frame_id}"
        print(f"Request URL: {url}")
        
        res = requests.put(url, headers=headers, json=payload)
        print(f"PUT response status: {res.status_code}")
        print(f"PUT response body: {res.text}")
        
        if res.status_code == 200:
            print("PUT SUCCESS!")
        else:
            print(f"PUT FAILED with status {res.status_code}")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_put()
