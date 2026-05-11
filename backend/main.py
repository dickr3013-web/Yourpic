from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session
from .database import create_db_and_tables, get_session
import uvicorn

from .routers import admin_router, client_router, auth, upload_router

app = FastAPI(title="Custom Frame API")

@app.middleware("http")
async def log_requests(request, call_next):
    print(f"INCOMING REQUEST: {request.method} {request.url.path}")
    response = await call_next(request)
    print(f"RESPONSE STATUS: {response.status_code} for {request.url.path}")
    return response

# Include Routers
app.include_router(auth.router)
app.include_router(admin_router.router)
app.include_router(client_router.router)
app.include_router(upload_router.router)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, specify the actual domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "Welcome to Custom Frame API"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
