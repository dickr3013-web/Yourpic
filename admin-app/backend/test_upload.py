import requests
import os

BASE_URL = "http://localhost:8001/api/v1"

def test_upload():
    # 1. Login
    print("Logging in...")
    login_res = requests.post(
        f"{BASE_URL}/auth/token",
        data={"username": "admin@admin.com", "password": "admin123456"}
    )
    if login_res.status_code != 200:
        print(f"Login failed: {login_res.text}")
        return
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Create a dummy image file
    with open("test_image.png", "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82")

    # 3. Upload image
    print("Uploading image...")
    with open("test_image.png", "rb") as f:
        files = {"file": ("test_image.png", f, "image/png")}
        res = requests.post(f"{BASE_URL}/admin/upload-simulation-photo", headers=headers, files=files)
    
    if res.status_code == 200:
        print(f"Upload successful: {res.json()}")
    else:
        print(f"Upload failed: {res.status_code} - {res.text}")

    # Cleanup
    os.remove("test_image.png")

if __name__ == "__main__":
    test_upload()
