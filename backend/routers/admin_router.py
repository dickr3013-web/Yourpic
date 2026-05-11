from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlmodel import Session, select, func
from typing import List, Optional
import uuid
from ..database import get_session
from ..models import User, Product, Order, Category, ProductModel, Payment, Project, ShippingZone, DeliveryPerson
from ..schemas import UserResponse, ProductCreate, ProductUpdate, CategoryCreate, CategoryResponse, ProductResponse
from ..services.notification_service import NotificationService
from ..services.export_service import ExportService
from fastapi.responses import Response
from ..auth import get_current_admin
import random
from datetime import datetime, timedelta, date

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])

# Dashboard Stats
@router.get("/stats")
def get_stats(period: str = "all", session: Session = Depends(get_session)):
    now = datetime.utcnow()
    query = select(Order)
    
    if period == "day":
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        query = query.where(Order.created_at >= start_date)
    elif period == "week":
        start_date = now - timedelta(days=7)
        query = query.where(Order.created_at >= start_date)
    elif period == "month":
        start_date = now - timedelta(days=30)
        query = query.where(Order.created_at >= start_date)
    elif period == "year":
        start_date = now - timedelta(days=365)
        query = query.where(Order.created_at >= start_date)

    orders = session.exec(query).all()
    clients_count = session.exec(select(func.count(User.id)).where(User.role == "client")).one()
    
    total_orders = len(orders)
    pending_orders = len([o for o in orders if o.order_status not in ["delivered", "cancelled"]])
    total_revenue = sum(o.total for o in orders if o.order_status != "cancelled")

    # Trends (Last 7 days)
    DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
    labels = []
    daily_orders = []
    daily_revenue = []
    
    # Fetch all orders from last 7 days for trends
    all_orders_7d = session.exec(select(Order).where(Order.created_at >= now - timedelta(days=7))).all()
    
    for i in range(6, -1, -1):
        d = (now - timedelta(days=i)).date()
        labels.append(DAYS_FR[d.weekday()])
        
        # Filter orders for this specific day
        day_orders = [o for o in all_orders_7d if o.created_at.date() == d]
        daily_orders.append(len(day_orders))
        daily_revenue.append(sum(o.total for o in day_orders if o.order_status != "cancelled"))

    recent_orders = session.exec(select(Order).order_by(Order.created_at.desc()).limit(5)).all()
    
    return {
        "total_clients": clients_count,
        "orders_count": total_orders,
        "pending_orders": pending_orders,
        "revenue": total_revenue,
        "recent_orders": recent_orders,
        "trends": {
            "labels": labels,
            "orders": daily_orders,
            "revenue": daily_revenue
        }
    }

# Category Management
@router.post("/categories", response_model=CategoryResponse)
def create_category(category_data: CategoryCreate, session: Session = Depends(get_session)):
    db_category = Category(**category_data.model_dump())
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category)).all()

@router.patch("/categories/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, category_update: dict, session: Session = Depends(get_session)):
    db_category = session.get(Category, category_id)
    if not db_category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    for key, value in category_update.items():
        if hasattr(db_category, key):
            setattr(db_category, key, value)
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

# Product Management
@router.post("/products", response_model=ProductResponse)
def create_product(product_data: ProductCreate, session: Session = Depends(get_session)):
    db_product = Product(**product_data.model_dump())
    session.add(db_product)
    session.commit()
    session.refresh(db_product)
    return db_product

@router.get("/products", response_model=List[Product])
def list_products(session: Session = Depends(get_session)):
    return session.exec(select(Product)).all()

@router.patch("/products/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, product_update: ProductUpdate, session: Session = Depends(get_session)):
    db_product = session.get(Product, product_id)
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)
    
    session.add(db_product)
    session.commit()
    session.refresh(db_product)
    return db_product

# Product Models
@router.get("/products/{product_id}/models", response_model=List[ProductModel])
def list_product_models(product_id: int, session: Session = Depends(get_session)):
    return session.exec(select(ProductModel).where(ProductModel.product_id == product_id)).all()

@router.post("/products/{product_id}/models", response_model=ProductModel)
def create_product_model(product_id: int, model: ProductModel, session: Session = Depends(get_session)):
    model.product_id = product_id
    session.add(model)
    session.commit()
    session.refresh(model)
    return model

# Order Management
@router.get("/orders", response_model=List[Order])
def list_orders(status: Optional[str] = None, session: Session = Depends(get_session)):
    statement = select(Order)
    if status:
        statement = statement.where(Order.order_status == status)
    return session.exec(statement).all()

@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: str, status: str, session: Session = Depends(get_session)):
    # Try UUID, if not, try integer if possible, but the model says UUID
    try:
        db_id = uuid.UUID(order_id)
    except ValueError:
        # If it's a numeric ID (like '5' from the logs), we might have an issue if the DB uses UUIDs.
        # But let's try to find it by integer just in case some records are legacy.
        # For now, let's just abort if not UUID to be safe, OR try to match order_code.
        raise HTTPException(status_code=400, detail="Invalid order ID format. Expected UUID.")
        
    order = session.get(Order, db_id)
    if not order: raise HTTPException(404, "Order not found")
    order.order_status = status
    session.add(order)
    session.commit()
    
    # Send Notification
    try:
        NotificationService.notify_order_status(
            session=session, 
            user_id=order.user_id, 
            order_code=order.order_code or str(order.id)[:8], 
            status=status
        )
    except Exception as e:
        print(f"Failed to send notification: {e}")

    return order

@router.patch("/orders/{order_id}/payment-status")
def update_payment_status(
    order_id: str,
    payment_status: str = Query(...),
    session: Session = Depends(get_session)
):
    print(f"DEBUG (ROOT BACKEND): update_payment_status called for order_id={order_id}, status={payment_status}")
    # Flexible ID handling
    order = None
    try:
        # 1. Try UUID
        db_id = uuid.UUID(order_id)
        order = session.get(Order, db_id)
    except ValueError:
        # 2. Try matching order_code
        order = session.exec(select(Order).where(Order.order_code == order_id)).first()
        
        # 3. If still not found and numeric, try matching as integer (for legacy/mock data)
        if not order and order_id.isdigit():
            order = session.get(Order, int(order_id))
            
    if not order:
        print(f"DEBUG (ROOT BACKEND): Order {order_id} not found")
        raise HTTPException(404, "Order not found")
    
    order.payment_status = payment_status
    session.add(order)
    session.commit()
    
    # Notify user of payment confirmation
    if payment_status == "confirmé":
        try:
            NotificationService.create_notification(
                session=session,
                user_id=order.user_id,
                title="Paiement Confirmé",
                message=f"Le paiement pour votre commande {order.order_code or str(order.id)[:8]} a été confirmé.",
                type="payment_success"
            )
        except Exception as e:
            print(f"Failed to notify payment status: {e}")

    session.refresh(order)
    return order

# Shipping Zones CRUD
@router.get("/shipping-zones", response_model=List[ShippingZone])
def list_shipping_zones(session: Session = Depends(get_session)):
    return session.exec(select(ShippingZone)).all()

@router.post("/shipping-zones", response_model=ShippingZone)
def create_shipping_zone(zone: ShippingZone, session: Session = Depends(get_session)):
    session.add(zone)
    session.commit()
    session.refresh(zone)
    return zone

# Client Management
@router.get("/clients", response_model=List[UserResponse])
def list_clients(session: Session = Depends(get_session)):
    return session.exec(select(User).where(User.role == "client", User.is_active == True)).all()

@router.patch("/clients/{user_id}/ban")
def ban_client(user_id: uuid.UUID, banned: bool, session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    if not user: raise HTTPException(404, "Client not found")
    user.banned = banned
    session.add(user)
    session.commit()
    return {"message": f"Client {'banni' if banned else 'débanni'}"}
