import requests

def test_login():
    url = "http://127.0.0.1:8001/api/v1/auth/token"
    # Port 8001 is for admin backend
    data = {
        "username": "admin@admin.com",
        "password": "admin123456"
    }
    
    print(f"Testing login at {url}...")
    try:
        response = requests.post(url, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_login()
