import requests

try:
    response = requests.get("http://localhost:8000/api/v1/client/categories")
    print(f"Status: {response.status_code}")
    print(f"Content: {response.text}")
except Exception as e:
    print(f"Error: {e}")
