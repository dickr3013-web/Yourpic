from app.api.v1.endpoints.admin.admin import router
import json

def list_admin_routes():
    print(f"Listing internal admin router routes:")
    for i, route in enumerate(router.routes):
        methods = getattr(route, "methods", [])
        print(f"{i}: {route.path} [{', '.join(methods)}]")

if __name__ == "__main__":
    list_admin_routes()
