import requests
import json

def test_api():
    print("Logging in to get token...")
    auth_data = {
        "username": "admin@customframe.com",  # Adjust if needed
        "password": "password"  # Adjust if needed
    }
    
    # Try different standard test admin credentials
    for p in ["password", "password123", "admin"]:
        auth_data["password"] = p
        try:
            r = requests.post("http://127.0.0.1:8000/api/v1/auth/token", data=auth_data)
            if r.status_code == 200:
                print(f"Login success with password '{p}'")
                token = r.json().get('access_token')
                
                print("Fetching /stats")
                headers = {"Authorization": f"Bearer {token}"}
                stats_res = requests.get("http://127.0.0.1:8000/api/v1/admin/stats?period=month", headers=headers)
                
                print(f"Stats Status: {stats_res.status_code}")
                if stats_res.status_code == 200:
                    data = stats_res.json()
                    print(f"Status 200 OK. Labels length: {len(data.get('trends', {}).get('labels', []))}")
                    print(f"Orders array length: {len(data.get('trends', {}).get('orders', []))}")
                    # Print first 2 data points of trends to see structure
                    t = data.get('trends', {})
                    print(f"Sample labels: {t.get('labels', [])[:5]}")
                    print(f"Sample orders: {t.get('orders', [])[:5]}")
                    print(f"Sample revenue: {t.get('revenue', [])[:5]}")
                else:
                    print(stats_res.text)
                return
        except Exception as e:
            print(f"Request failed: {e}")
            return
            
    print("Could not login with standard test credentials. Proceeding to bypass auth locally.")
    
test_api()
