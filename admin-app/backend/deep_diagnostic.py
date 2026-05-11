import requests

BASE_URL = "http://127.0.0.1:8000/api/v1"

urls_to_test = [
    f"{BASE_URL}/admin/categories",
    f"{BASE_URL}/admin/categories/",
    f"{BASE_URL}/admin/products",
    f"{BASE_URL}/admin/products/",
    "http://127.0.0.1:8000/",
    "http://127.0.0.1:8000/docs"
]

print("Starting deep URL diagnostic...")
for url in urls_to_test:
    try:
        r = requests.get(url, timeout=2)
        print(f"GET {url} -> {r.status_code}")
        
        # Test OPTIONS to see allowed methods if 405 or 404
        if r.status_code == 404 or r.status_code == 405:
            opt = requests.options(url, timeout=2)
            print(f"  OPTIONS {url} -> {opt.status_code} Allowed: {opt.headers.get('Allow', 'None')}")
            
    except Exception as e:
        print(f"GET {url} -> FAILED: {str(e)}")
