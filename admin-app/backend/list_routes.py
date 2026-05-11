from app.main import app
import json

def list_routes():
    routes = []
    for route in app.routes:
        if hasattr(route, "path"):
            routes.append(f"{route.path} [{', '.join(route.methods)}]")
    
    print("\n".join(sorted(routes)))

if __name__ == "__main__":
    list_routes()
