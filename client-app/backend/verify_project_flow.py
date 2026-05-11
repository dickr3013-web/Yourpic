import requests
import json
import random
import string

BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_flow():
    # 1. Register a test user
    email = f"test_{''.join(random.choices(string.ascii_lowercase, k=5))}@example.com"
    password = "password123"
    
    reg_data = {
        "email": email,
        "password": password,
        "full_name": "Test User",
        "phone_number": "12345678"
    }
    
    print(f"Registering {email}...")
    res = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    if res.status_code != 200:
        print(f"Registration failed: {res.text}")
        return
    
    # 2. Login to get token
    print("Logging in...")
    login_data = {"username": email, "password": password}
    res = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if res.status_code != 200:
        print(f"Login failed: {res.text}")
        return
    
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Create a project
    project_data = {
        "name": "Test Project",
        "frame_id": 1,
        "data": json.dumps({"test": True})
    }
    
    print("Creating project...")
    res = requests.post(f"{BASE_URL}/client/projects", json=project_data, headers=headers)
    if res.status_code == 200:
        print("Project created successfully!")
        print(res.json())
    else:
        print(f"Project creation failed: {res.status_code}")
        print(res.text)
        return

    # 4. Upload photo
    project_id = res.json().get("id")
    if project_id:
        print("Uploading photo...")
        from PIL import Image
        import io
        img = Image.new('RGB', (100, 100), color = 'red')
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='JPEG')
        img_byte_arr.seek(0)
        
        files = {'file': ('test.jpg', img_byte_arr, 'image/jpeg')}
        res = requests.post(f"{BASE_URL}/client/projects/{project_id}/photos", files=files, headers=headers)
        if res.status_code == 200:
            print("Photo uploaded successfully!")
            print(res.json())
        else:
            print(f"Photo upload failed: {res.status_code}")
            print(res.text)

if __name__ == "__main__":
    test_flow()
