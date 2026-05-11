from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlmodel import Session, select, func, and_
from typing import List, Dict, Optional
from app.db.database import get_session
from app.models.models import Order, User, Frame, Category, PromoCode, Payment
from app.schemas.schemas import OrderOut, FrameOut, FrameCreate, CategoryOut, CategoryCreate, PromoCodeOut, PromoCodeBase
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.export_service import ExportService
from app.services.notification_service import NotificationService
from datetime import datetime, timedelta

router = APIRouter()

def check_admin(user: User = Depends(get_current_user)):
    if not (user.role == 'admin' or user.is_superuser):
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs.")
    return user

@router.get("/stats")
def get_stats(
    period: str = Query("day", enum=["day", "week", "month", "year"]),
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    now = datetime.utcnow()
    if period == "day":
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "week":
        start_date = now - timedelta(days=now.weekday())
    elif period == "month":
        start_date = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    else:
        start_date = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

    # Statistiques de base
    orders_count = session.exec(select(func.count(Order.id)).where(Order.created_at >= start_date)).first() or 0
    revenue = session.exec(select(func.sum(Order.total_amount)).where(Order.status == "livrée")).first() or 0
    pending_orders = session.exec(select(func.count(Order.id)).where(Order.status == "en cours")).first() or 0
    total_clients = session.exec(select(func.count(User.id)).where(User.is_superuser == False)).first() or 0

    return {
        "orders_count": orders_count,
        "revenue": revenue,
        "pending_orders": pending_orders,
        "total_clients": total_clients
    }

@router.get("/orders", response_model=List[OrderOut])
def get_orders(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    return session.exec(select(Order).order_by(Order.created_at.desc())).all()

@router.patch("/orders/{order_id}/status")
def update_status(order_id: int, status: str, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    order = session.get(Order, order_id)
    if not order: raise HTTPException(status_code=404)
    order.status = status
    session.add(order)
    session.commit()
    
    # Notifier le client
    NotificationService.notify_order_status_change(
        user_id=order.user_id,
        order_code=order.order_code,
        new_status=status
    )
    
    return order
    
@router.patch("/orders/{order_id}/confirm-payment")
def confirm_payment(order_id: int, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    order = session.get(Order, order_id)
    if not order: raise HTTPException(status_code=404)
    
    order.payment_status = "confirmé"
    order.status = "en cours" # Move from 'en attente de validation' to 'en cours'
    
    # Create a dummy payment record for tracking if it doesn't exist
    if not order.payments:
        payment = Payment(
            order_id=order.id,
            transaction_id=f"CASH-{order.order_code}",
            amount=order.total_amount,
            method="Especes",
            status="confirmé"
        )
        session.add(payment)

    session.add(order)
    session.commit()
    session.refresh(order)
    
    # Notifier le client
    NotificationService.push_notification(
        user_id=order.user_id,
        title="Paiement confirmé",
        message=f"Le paiement pour votre commande #{order.order_code} a été confirmé. Elle est maintenant en cours de traitement."
    )
    
    return order

# --- Gestion des Codes Promo ---

@router.post("/promos", response_model=PromoCodeOut)
def create_promo(promo_in: PromoCodeBase, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_promo = PromoCode.model_validate(promo_in)
    session.add(db_promo)
    session.commit()
    session.refresh(db_promo)
    return db_promo

@router.get("/promos", response_model=List[PromoCodeOut])
def get_promos(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    return session.exec(select(PromoCode)).all()

# --- Gestion des Clients ---

@router.get("/clients")
def get_clients(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    clients = session.exec(select(User).where(User.is_superuser == False)).all()
    return clients

@router.patch("/clients/{client_id}/moderate")
def moderate_client(client_id: int, is_active: bool, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    client = session.get(User, client_id)
    if not client: raise HTTPException(status_code=404)
    client.is_active = is_active
    session.add(client)
    session.commit()
    return client

@router.get("/export/orders")
def export_orders(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    orders = session.exec(select(Order)).all()
    csv_data = ExportService.export_orders_to_csv(orders)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=orders_export.csv"}
    )

@router.get("/export/clients")
def export_clients(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    clients = session.exec(select(User).where(User.is_superuser == False)).all()
    csv_data = ExportService.export_clients_to_csv(clients)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=clients_export.csv"}
    )
