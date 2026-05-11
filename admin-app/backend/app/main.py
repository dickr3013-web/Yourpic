from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.v1.api_router import api_router
from app.core.config import settings
from app.db.database import init_db
import os

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

@app.get("/test-root")
def test_root():
    return {"status": "ok", "message": "Root app is active"}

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

# CORS Middleware Configuration
# We explicitly allow origins defined in settings
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

@app.middleware("http")
async def log_requests(request, call_next):
    print(f"INCOMING REQUEST: {request.method} {request.url.path}")
    response = await call_next(request)
    print(f"RESPONSE STATUS: {response.status_code} for {request.url.path}")
    return response

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", tags=["Health"])
def health_check():
    from datetime import datetime
    return {
        "status": "ok", 
        "message": "Custom Frame Admin API is running on Port 8000",
        "timestamp": datetime.utcnow().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    # Enforce Port 8001 execution
    uvicorn.run(app, host="0.0.0.0", port=8000)
