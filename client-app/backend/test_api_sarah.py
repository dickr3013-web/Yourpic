import requests

BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_api():
    try:
        print(f"Testing {BASE_URL}/client/categories")
        response = requests.get(f"{BASE_URL}/client/categories")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        print(f"\nTesting {BASE_URL}/client/products")
        response = requests.get(f"{BASE_URL}/client/products")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
