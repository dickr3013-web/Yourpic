from fastapi import APIRouter
import logging

# Set up logging
logger = logging.getLogger(__name__)

# Import sub-routers
from app.api.v1.endpoints.client import auth, products, orders, categories, upload, projects
from app.api.v1.endpoints.admin import admin

# Create the main router
api_router = APIRouter()

# Include sub-routers
# Auth: /api/v1/auth
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# Client routes: /api/v1/client/...
api_router.include_router(categories.router, prefix="/client/categories", tags=["Categories"])
api_router.include_router(products.router, prefix="/client/products", tags=["Products"])
api_router.include_router(orders.router, prefix="/client/orders", tags=["Orders"])
api_router.include_router(projects.router, prefix="/client/projects", tags=["Projects"])
api_router.include_router(upload.router, prefix="/client/upload", tags=["Upload"])

# Admin routes: /api/v1/admin/...
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])

# Test endpoint to verify the router is mounted
@api_router.get("/test", tags=["Test"])
def test_router():
    return {"message": "API router is correctly active and mounted"}
