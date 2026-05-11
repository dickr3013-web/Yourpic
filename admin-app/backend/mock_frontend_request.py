
import requests
import json

# Replace with the actual URL if different
API_BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_frontend_mock_create():
    # 1. Login to get token (if needed, but for now we expect a 401 if we don't)
    # Actually, we should use the same credentials as the admin.
    # In earlier conversations, credentials were 'esetspub@gmail.com' and 'Webuy123@'.
    
    login_data = {
        "username": "testadmin@example.com",
        "password": "password123"
    }
    
    try:
        print(f"Logging in to {API_BASE_URL}/auth/token...")
        response = requests.post(f"{API_BASE_URL}/auth/token", data=login_data)
        if response.status_code != 200:
            print(f"Login failed: {response.status_code} - {response.text}")
            return
        
        token = response.json().get("access_token")
        print("Login successful. Token obtained.")
        
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        category_data = {
            "name": "Cadres classiques mock",
            "description": "cadres simples, facile mais qui marque a vie"
        }
        
        print(f"Attempting to create category via POST {API_BASE_URL}/admin/categories...")
        response = requests.post(f"{API_BASE_URL}/admin/categories", headers=headers, json=category_data)
        
        if response.status_code == 200:
            print("Successfully created category!")
            print(json.dumps(response.json(), indent=2))
        else:
            print(f"Failed to create category: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_frontend_mock_create()
