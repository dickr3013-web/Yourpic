from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlmodel import Session, select
from typing import List, Optional
import uuid
import os
import shutil
from datetime import datetime
from ..database import get_session
from ..models import User, Product, ProductModel, Project, Order, Payment, ShippingZone, DeliveryPerson, Category
from ..auth import get_current_user
from ..schemas import ProjectCreate, ProjectResponse, OrderCreate, UserResponse, CategoryResponse, ProductResponse
import json
import random
import string
from ..services.simulation_service import SimulationService
from ..services.payment_gateway import PaymentGateway

router = APIRouter(prefix="/client", tags=["client"])

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category).where(Category.is_active == True)).all()

@router.get("/products", response_model=List[ProductResponse])
def get_products(category_id: Optional[int] = None, session: Session = Depends(get_session)):
    query = select(Product).where(Product.active == True)
    if category_id:
        query = query.where(Product.category_id == category_id)
    return session.exec(query).all()

@router.get("/products/{product_id}/models", response_model=List[ProductModel])
def get_product_models(product_id: int, session: Session = Depends(get_session)):
    return session.exec(select(ProductModel).where(ProductModel.product_id == product_id)).all()

@router.get("/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

# Project Management
@router.post("/projects", response_model=ProjectResponse)
def create_project(project_data: ProjectCreate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    # Note: ProjectCreate schema might need update to include product_id and model_id
    db_project = Project(
        user_id=current_user.id,
        product_id=project_data.product_id,
        model_id=project_data.model_id,
        status="draft"
    )
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project

@router.get("/projects", response_model=List[ProjectResponse])
def list_projects(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    return session.exec(select(Project).where(Project.user_id == current_user.id)).all()

@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(project_id: uuid.UUID, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    return project

@router.patch("/projects/{project_id}")
def update_project(project_id: uuid.UUID, project_update: dict, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    db_project = session.get(Project, project_id)
    if not db_project or db_project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    for key, value in project_update.items():
        if hasattr(db_project, key):
            setattr(db_project, key, value)
    
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project

# Shipping Zones
@router.get("/shipping/zones", response_model=List[ShippingZone])
def get_shipping_zones(session: Session = Depends(get_session)):
    return session.exec(select(ShippingZone)).all()

# Order Management
@router.post("/orders")
def place_order(order_data: OrderCreate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    # Check project
    project = session.get(Project, order_data.project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")

    order_code = "".join(random.choices(string.ascii_uppercase + string.digits, k=8))
    
    new_order = Order(
        user_id=current_user.id,
        project_id=project.id,
        order_status="pending",
        payment_status="unpaid",
        order_code=order_code,
        total=order_data.total_amount,
        shipping_address=order_data.shipping_address,
        shipping_zone_id=order_data.shipping_zone_id
    )
    session.add(new_order)
    session.flush() # To get the order ID

    # Handle Payment
    payment_result = None
    if order_data.payment_method == "mobile_money":
        # Detective operator from phone or use a provided one?
        # For now, let's assume we have the phone in user profile or order profile
        operator = PaymentGateway.detect_operator(current_user.phone or "")
        payment_result = PaymentGateway.process_mesomb_payment(
            phone=current_user.phone or "",
            amount=order_data.total_amount,
            operator=operator,
            order_id=str(new_order.id)
        )
        
        # Create Payment record
        payment = Payment(
            order_id=new_order.id,
            method="mobile_money",
            transaction_id=payment_result.get("transaction_id"),
            amount=order_data.total_amount,
            status="completed" if payment_result.get("success") else "failed"
        )
        session.add(payment)
        
        if payment_result.get("success"):
            new_order.payment_status = "paid"
            project.status = "paid"

    # Update project status if not already updated by payment
    if project.status == "draft":
        project.status = "pending_payment"
    
    session.add(project)
    session.commit()
    session.refresh(new_order)
    
    return {
        "message": "Commande enregistrée", 
        "order_id": str(new_order.id),
        "payment_result": payment_result
    }

@router.post("/projects/{project_id}/preview")
async def generate_project_preview(
    project_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    product = project.product
    if not product.template_image:
        raise HTTPException(status_code=400, detail="Ce produit ne supporte pas la simulation")
    
    photo_paths = [p["url"] for p in project.photos]
    if not photo_paths:
        raise HTTPException(status_code=400, detail="Aucune photo dans le projet")
    
    try:
        preview_url = SimulationService.generate_preview(
            template_path=product.template_image,
            photo_paths=photo_paths,
            attributes=product.attributes
        )
        project.preview_image = preview_url
        session.add(project)
        session.commit()
        return {"preview_url": preview_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur simulation: {str(e)}")

@router.post("/projects/{project_id}/photos")
async def add_project_photo(
    project_id: uuid.UUID,
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    project = session.get(Project, project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    # Use upload logic (reusing logic from upload_router or similar)
    UPLOAD_DIR = "uploads"
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
        
    file_extension = os.path.splitext(image.filename)[1]
    file_name = f"{project_id}_{os.urandom(4).hex()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    # Add to project photos
    new_photo = {
        "id": os.urandom(4).hex(),
        "url": file_path, # In a real app, this would be a full URL
        "filename": image.filename,
        "created_at": datetime.utcnow().isoformat()
    }
    
    # We need to treat photos list as immutable for SQLAlchemy/SQLModel to detect change if using JSON column incorrectly, 
    # but with SQLModel and JSON Column it usually works. Let's be explicit.
    current_photos = list(project.photos)
    current_photos.append(new_photo)
    project.photos = current_photos
    
    session.add(project)
    session.commit()
    session.refresh(project)
    
    return new_photo

@router.get("/orders", response_model=List[Order])
def get_order_history(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    return session.exec(select(Order).where(Order.user_id == current_user.id)).all()
