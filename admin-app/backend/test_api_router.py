from app.api.v1.api_router import api_router
import json

def test_api_router():
    print(f"Listing all routes in api_router:")
    for i, route in enumerate(api_router.routes):
        path = getattr(route, "path", "N/A")
        # In case of mount or include, it might be a bit different
        print(f"{i}: {path}")

if __name__ == "__main__":
    test_api_router()
