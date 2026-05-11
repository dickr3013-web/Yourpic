import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Ensure the current directory is in Python path (helps with imports)
sys.path.insert(0, os.getcwd())

# Import settings and db
try:
    from app.core.config import settings
    from app.db.database import init_db
    print("Settings and db imported.")
except Exception as e:
    print(f"Failed to import settings/db: {e}")
    sys.exit(1)

# Import the API router
try:
    print("Importing api_router...")
    from app.api.v1.api_router import api_router
    print("api_router imported successfully")
    # Print all routes from the router to confirm
    print("Routes in api_router:")
    for route in api_router.routes:
        methods = getattr(route, "methods", "MOUNT")
        print(f"  {methods} {route.path}")
except Exception as e:
    print(f"Failed to import api_router: {e}")
    sys.exit(1)

# Create FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Create uploads dir if not exists
if not os.path.exists("uploads"):
    os.makedirs("uploads")

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Startup Event
@app.on_event("startup")
def on_startup():
    print("Starting up Custom Frame API...")
    init_db()
    print("Database initialized.")

# CORS Middleware - Exhaustive configuration for complex requests (like DELETE)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600, # Cache preflight for 10 minutes
)

# Custom exception handling to ensure CORS on error responses
from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import HTTPException as StarletteHTTPException

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    response = JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )
    # Manual CORS headers for errors to satisfy browser safety checks
    origin = request.headers.get("origin")
    if origin in settings.BACKEND_CORS_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    return response

# Include the API router
app.include_router(api_router, prefix=settings.API_V1_STR)

# Diagnostic: Dump routes to a file
with open(r"c:\xampp\htdocs\Dossier Admin\custom-frame\react-version\client-app\backend\registered_routes.txt", "w") as f:
    for route in app.routes:
        methods = getattr(route, "methods", "N/A")
        f.write(f"{methods} {route.path}\n")

# Health check endpoint (must be after app is created)
@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "message": f"{settings.PROJECT_NAME} is active and running"}

# ⚠️  NE PAS utiliser 'fastapi dev' directement — toujours utiliser start_server.bat
# ou lancer: uvicorn main:app --host 0.0.0.0 --port 8001 --reload
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=True)