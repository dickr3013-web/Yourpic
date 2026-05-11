import requests
import time

def test_registration():
    url = "http://localhost:8000/api/v1/auth/register"
    unique_email = f"test_client_{int(time.time())}@example.com"
    payload = {
        "email": unique_email,
        "password": "password123",
        "full_name": "Test Client Registration",
        "phone_number": "0123456789"
    }
    
    try:
        print(f"Testing registration with email: {unique_email}")
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response Body: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_registration()
