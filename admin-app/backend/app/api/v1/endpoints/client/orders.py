from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
from app.db.database import get_session
from app.models.models import Order, OrderItem, User, Project, ProjectPhoto
from app.schemas.schemas import OrderOut, OrderCreate
from app.api.v1.endpoints.client.auth import get_current_user
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/", response_model=OrderOut)
async def create_order(
    order_in: OrderCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    # 1. Vérifier le projet
    project = session.get(Project, order_in.project_id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    # 2. Calculer le montant total (simplifié ici, devrait venir du modèle du cadre)
    # Pour l'instant on récupère l'info du projet ou on simule
    total_amount = 5000  # Valeur par défaut si non calculée
    
    # 3. Créer la commande
    order_code = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    
    db_order = Order(
        user_id=current_user.id,
        project_id=project.id,
        order_code=order_code,
        total_amount=total_amount, # À affiner selon le prix réel
        payment_method=order_in.payment_method,
        payment_status=order_in.payment_status or "en attente",
        status="en cours",
        delivery_fee=0 # À gérer avec les zones de livraison
    )
    
    session.add(db_order)
    session.commit()
    session.refresh(db_order)
    
    # 4. Transférer les photos du projet vers les items de la commande (optionnel selon structure)
    # Dans ce modèle simplifié, on garde le lien via project_id
    
    return db_order


