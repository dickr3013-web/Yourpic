from fastapi import APIRouter
from app.api.v1.endpoints.client import auth, products, orders, projects, webhooks
from app.api.v1.endpoints.admin.admin import router as admin_router

api_router = APIRouter()

# Client Endpoints
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(orders.router, prefix="/orders", tags=["Orders"])
api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])
api_router.include_router(webhooks.router, prefix="/webhooks", tags=["Webhooks"])

# Admin Endpoints
api_router.include_router(admin_router, prefix="/admin", tags=["Admin"])
