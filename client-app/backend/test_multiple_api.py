import requests

endpoints = [
    "/",
    "/api/v1/test",
    "/api/v1/client/categories/test",
    "/api/v1/client/categories",
    "/api/v1/client/categories/"
]

for ep in endpoints:
    try:
        response = requests.get(f"http://localhost:8000{ep}")
        print(f"GET {ep} -> Status: {response.status_code}")
    except Exception as e:
        print(f"GET {ep} -> Error: {e}")
