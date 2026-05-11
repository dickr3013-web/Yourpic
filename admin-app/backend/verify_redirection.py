import requests
import json

base_url = "http://127.0.0.1:8001/api/v1"

print("--- Step 1: Login ---")
login_url = f"{base_url}/auth/token"
payload = {
    "username": "admin@admin.com",
    "password": "admin123456"
}

try:
    login_res = requests.post(login_url, data=payload)
    if login_res.status_code == 200:
        token = login_res.json().get("access_token")
        print("Login Successful. Token obtained.")
        
        print("\n--- Step 2: GET /auth/me ---")
        me_url = f"{base_url}/auth/me"
        headers = {"Authorization": f"Bearer {token}"}
        me_res = requests.get(me_url, headers=headers)
        
        print(f"Status: {me_res.status_code}")
        print(json.dumps(me_res.json(), indent=2))
    else:
        print(f"Login Failed: {login_res.status_code} - {login_res.text}")
except Exception as e:
    print(f"Error: {e}")
