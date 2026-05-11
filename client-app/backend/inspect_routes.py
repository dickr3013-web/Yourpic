import os
import sys

# Add current dir to path
sys.path.insert(0, os.getcwd())

try:
    from main import app
    print("Routes registered in app:")
    for route in app.routes:
        methods = getattr(route, "methods", "N/A")
        print(f"  {methods} {route.path}")
except Exception as e:
    print(f"Error: {e}")
