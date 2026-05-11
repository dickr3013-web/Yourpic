from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from sqlalchemy import func
from sqlalchemy.orm import selectinload
from typing import List, Optional, Dict, Any
from app.db.database import get_session
from app.models.models import Order, OrderItem, User, Frame, ClientPhoto, PromoCode, Payment, Project
from app.schemas.schemas import OrderOut, OrderCreate
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.notification_service import NotificationService
from app.services.payment_service import PaymentService
import random
import string
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/", response_model=OrderOut)
async def create_order(
    order_in: OrderCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    # 1. Calcul du montant total et validation des produits
    total_amount = 0.0
    items_to_create = []
    
    for item in order_in.items:
        frame = session.get(Frame, item["frame_id"])
        if not frame:
            raise HTTPException(status_code=404, detail=f"Frame {item['frame_id']} not found")
        
        item_total = frame.price * item["quantity"]
        total_amount += item_total
        items_to_create.append((frame, item))

    # 2. Gestion du code promo
    discount_amount = 0.0
    if order_in.promo_code:
        promo = session.exec(select(PromoCode).where(PromoCode.code == order_in.promo_code, PromoCode.is_active == True)).first()
        if promo and (promo.valid_until is None or promo.valid_until > datetime.utcnow()):
            if total_amount >= promo.min_order_amount:
                if promo.discount_percent:
                    discount_amount = total_amount * (promo.discount_percent / 100)
                elif promo.discount_amount:
                    discount_amount = promo.discount_amount
                
                # Limitation au montant total
                discount_amount = min(discount_amount, total_amount)

    # 3. Création de la commande
    order_code = f"ORD-{''.join(random.choices(string.ascii_uppercase + string.digits, k=8))}"
    db_order = Order(
        user_id=current_user.id,
        order_code=order_code,
        total_amount=total_amount - discount_amount,
        discount_amount=discount_amount,
        payment_method=order_in.payment_method,
        status="en cours",
        payment_status="en attente" # Default
    )
    
    # --- Integration MeSomb (Mobile Money) ---
    db_payment = None
    transaction_ref = f"TRX-{db_order.order_code}"
    
    # 3.1 Handle Payment Logic
    if order_in.payment_method in ["MTN", "ORANGE"]:
        if not order_in.payer:
             raise HTTPException(status_code=400, detail="Numéro de téléphone requis pour le paiement mobile.")
        
        try:
            mesomb_res = await PaymentService.collect_payment(
                amount=db_order.total_amount,
                service=order_in.payment_method,
                payer=order_in.payer,
                nonce=db_order.order_code
            )
            
            is_success = PaymentService.is_success(mesomb_res)
            
            # Create payment record
            db_payment = Payment(
                order_id=0, # Will be set after order save
                transaction_id=mesomb_res.transaction.pk if hasattr(mesomb_res, 'transaction') else transaction_ref,
                amount=db_order.total_amount,
                method=order_in.payment_method,
                status="confirmé" if is_success else "échoué"
            )
            
            if is_success:
                db_order.payment_status = "confirmé"
                db_order.status = "en cours"
            else:
                db_order.payment_status = "échoué"
                db_order.status = "annulée"
                
        except Exception as e:
            logger.error(f"Erreur de paiement MeSomb : {str(e)}")
            db_order.payment_status = "échoué"
            db_order.status = "annulée"
            
    elif order_in.payment_method == "Especes":
        db_order.payment_status = "en attente" 
        db_order.status = "en attente de validation"

    # --- 4. Persistance ---
    try:
        # Save Order first to get ID
        session.add(db_order)
        session.commit()
        session.refresh(db_order)
        
        # Save Items and Photos
        for frame, item_data in items_to_create:
            db_item = OrderItem(
                order_id=db_order.id,
                frame_id=frame.id,
                quantity=item_data["quantity"],
                price_at_purchase=frame.price
            )
            session.add(db_item)
            session.flush()

            for photo in item_data.get("photos", []):
                session.add(ClientPhoto(
                    order_item_id=db_item.id,
                    file_path=photo["file_path"],
                    position=photo["position"]
                ))
        
        # Save Payment if MM was attempted
        if db_payment:
            db_payment.order_id = db_order.id
            session.add(db_payment)
        
        session.commit()
        session.refresh(db_order)
        
    except Exception as e:
        logger.error(f"Erreur lors de la sauvegarde finale de la commande : {str(e)}")
        session.rollback()
        raise HTTPException(status_code=500, detail="Une erreur est survenue lors de l'enregistrement de la commande.")

    # Notifier le client (optionnel, ne bloque pas le retour)
    try:
        NotificationService.push_notification(
            user_id=current_user.id,
            title="Commande enregistrée",
            message=f"Votre commande #{db_order.order_code} a été créée avec succès. Statut : {db_order.status}."
        )
    except: pass

    return db_order

@router.get("/my-orders", response_model=List[OrderOut])
def get_my_orders(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    return session.exec(
        select(Order)
        .where(Order.user_id == current_user.id)
        .options(
            selectinload(Order.items).selectinload(OrderItem.client_photos),
            selectinload(Order.items).selectinload(OrderItem.frame).selectinload(Frame.images)
        )
        .order_by(Order.created_at.desc())
    ).all()

@router.get("/summary")
def get_dashboard_summary(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    try:
        # 1. Counts
        projects_count = session.exec(
            select(func.count(Project.id)).where(Project.user_id == current_user.id, Project.status == "draft")
        ).first() or 0
        
        all_orders = session.exec(
            select(Order).where(Order.user_id == current_user.id)
        ).all()
        
        delivered_count = sum(1 for o in all_orders if o.status in ["livrée", "delivered"])
        pending_count = sum(1 for o in all_orders if o.status in ["en cours", "en attente de validation"])
        
        # 2. Recent activity (top 5 combined)
        recent_projects = session.exec(
            select(Project)
            .where(Project.user_id == current_user.id, Project.status != "draft")
            .order_by(Project.created_at.desc())
            .limit(2)
        ).all()
        
        recent_orders = session.exec(
            select(Order)
            .where(Order.user_id == current_user.id)
            .order_by(Order.created_at.desc())
            .limit(3)
        ).all()
        
        activity = []
        for p in recent_projects:
            activity.append({
                "type": "project",
                "id": p.id,
                "title": p.name or f"Projet #{str(p.id)[:8]}",
                "status": p.status,
                "date": p.created_at
            })
        for o in recent_orders:
            activity.append({
                "type": "order",
                "id": o.id,
                "title": f"Commande #{o.order_code}",
                "status": o.status,
                "date": o.created_at
            })
        
        activity.sort(key=lambda x: x["date"], reverse=True)
        
        return {
            "stats": {
                "ongoing": projects_count,
                "completed": delivered_count,
                "pending": pending_count
            },
            "recent_activity": activity[:4]
        }
    except Exception as e:
        logger.error(f"Error in get_dashboard_summary: {e}")
        # Return empty data instead of 500 to keep UI responsive
        return {
            "stats": {"ongoing": 0, "completed": 0, "pending": 0},
            "recent_activity": []
        }

@router.patch("/{order_id}/cancel", response_model=OrderOut)
def cancel_order(
    order_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    order = session.get(Order, order_id)
    if not order or order.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Commande non trouvée.")
    
    if order.status in ["livrée", "delivered"]:
        raise HTTPException(status_code=400, detail="Impossible d'annuler une commande déjà livrée.")
        
    if order.status == "annulée":
        return order # Already cancelled
        
    order.status = "annulée"
    order.payment_status = "échoué" # Consistent with cancellation
    
    # Update associated payment if exists
    for payment in order.payments:
        payment.status = "échoué"
        session.add(payment)
        
    session.add(order)
    session.commit()
    session.refresh(order)
    
    # Notifier l'utilisateur
    try:
        NotificationService.push_notification(
            user_id=current_user.id,
            title="Commande annulée",
            message=f"Votre commande #{order.order_code} a été annulée avec succès."
        )
    except: pass
    
    return order
