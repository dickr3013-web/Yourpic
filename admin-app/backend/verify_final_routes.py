from fastapi import FastAPI
from app.api.v1.api_router import api_router
from app.core.config import settings

def test_final_routes():
    app = FastAPI()
    app.include_router(api_router, prefix=settings.API_V1_STR)
    
    print("\nListing all routes in the constructed app:")
    for route in app.routes:
        if hasattr(route, "path"):
            methods = getattr(route, "methods", [])
            print(f"{route.path} [{', '.join(methods)}]")

if __name__ == "__main__":
    test_final_routes()
