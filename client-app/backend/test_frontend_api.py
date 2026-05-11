"""
Frontend Integration Test Script
This script tests the registration flow by simulating frontend API calls
"""
import requests
import time
import json

BASE_URL = "http://localhost:8002/api/v1/auth"

def print_header(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}\n")

def test_valid_registration():
    print_header("Test 1: Valid Registration")
    timestamp = int(time.time())
    data = {
        "email": f"frontend_test_{timestamp}@example.com",
        "password": "testpassword123",
        "full_name": "Frontend Test User"
    }
    
    print(f">> Registering: {data['email']}")
    try:
        response = requests.post(f"{BASE_URL}/register", json=data)
        print(f"[OK] Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            print("\n✓ Expected: Frontend should redirect to /login")
            print("✓ No error message should be displayed")
            return True
        else:
            print(f"\n✗ Unexpected status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_duplicate_email():
    print_header("Test 2: Duplicate Email Registration")
    email = "test_duplicate@example.com"
    data = {
        "email": email,
        "password": "testpassword123",
        "full_name": "Duplicate User"
    }
    
    print(f"📧 First registration: {email}")
    r1 = requests.post(f"{BASE_URL}/register", json=data)
    print(f"Status: {r1.status_code}")
    
    print(f"\n📧 Second registration (duplicate): {email}")
    try:
        r2 = requests.post(f"{BASE_URL}/register", json=data)
        print(f"✅ Status: {r2.status_code}")
        response_data = r2.json()
        print(f"📦 Response: {json.dumps(response_data, indent=2)}")
        
        if r2.status_code == 400:
            detail = response_data.get('detail', '')
            print(f"\n✓ Expected error message to display: \"{detail}\"")
            print("✓ Frontend should show this in red alert box")
            print("✓ User should stay on registration page")
            return True
        else:
            print(f"\n✗ Unexpected status code: {r2.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_invalid_email():
    print_header("Test 3: Invalid Email Format")
    data = {
        "email": "invalid-email-no-at-sign",
        "password": "testpassword123",
        "full_name": "Invalid Email User"
    }
    
    print(f"📧 Registering with invalid email: {data['email']}")
    try:
        response = requests.post(f"{BASE_URL}/register", json=data)
        print(f"✅ Status: {response.status_code}")
        response_data = response.json()
        print(f"📦 Response: {json.dumps(response_data, indent=2)}")
        
        if response.status_code == 422:
            detail = response_data.get('detail', [])
            if isinstance(detail, list) and len(detail) > 0:
                error_msg = detail[0].get('msg', '')
                print(f"\n✓ Validation error detected")
                print(f"✓ Error message: \"{error_msg}\"")
                print(f"✓ Frontend (after fix) should display: \"{error_msg}\"")
                print("✓ User should see this in red alert box")
                return True
            else:
                print("\n✗ Expected validation error array")
                return False
        else:
            print(f"\n✗ Unexpected status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_network_error():
    print_header("Test 4: Network Error Simulation")
    print("⚠️ This test requires stopping the backend server")
    print("⚠️ Skipping automated test - manual verification needed")
    print("\nManual steps:")
    print("1. Stop the backend server")
    print("2. Try to register on frontend")
    print("3. Expected: 'Erreur lors de l'inscription. Veuillez réessayer.'")
    print("4. Restart backend server")
    return None

def main():
    print("\n" + "="*60)
    print("  FRONTEND REGISTRATION INTEGRATION TEST SUITE")
    print("="*60)
    print("\nTesting backend API responses that frontend will receive...")
    print("Frontend URL: http://localhost:3004/register")
    print("Backend API: http://localhost:8002/api/v1/auth/register\n")
    
    results = []
    
    # Run tests
    results.append(("Valid Registration", test_valid_registration()))
    results.append(("Duplicate Email", test_duplicate_email()))
    results.append(("Invalid Email Format", test_invalid_email()))
    results.append(("Network Error", test_network_error()))
    
    # Summary
    print_header("TEST SUMMARY")
    passed = sum(1 for _, result in results if result is True)
    failed = sum(1 for _, result in results if result is False)
    skipped = sum(1 for _, result in results if result is None)
    
    for test_name, result in results:
        if result is True:
            print(f"✅ {test_name}: PASSED")
        elif result is False:
            print(f"❌ {test_name}: FAILED")
        else:
            print(f"⏭️  {test_name}: SKIPPED")
    
    print(f"\nTotal: {len(results)} tests")
    print(f"Passed: {passed}, Failed: {failed}, Skipped: {skipped}")
    
    print("\n" + "="*60)
    print("  FRONTEND CODE CHANGES MADE")
    print("="*60)
    print("\n✅ Updated Register.jsx error handling (lines 25-41)")
    print("   - Now properly handles array-based validation errors (422)")
    print("   - Extracts first error message from validation errors")
    print("   - Maintains backward compatibility with string errors (400)")
    print("\n📝 Next Steps:")
    print("   1. Frontend will auto-reload with changes (Vite HMR)")
    print("   2. Test manually at http://localhost:3004/register")
    print("   3. Try all scenarios above in the browser")
    print("   4. Verify error messages display correctly")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
