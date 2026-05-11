from fastapi import APIRouter, Depends, HTTPException, Query, File, UploadFile
from sqlmodel import Session, select, func, and_
from typing import List, Dict, Optional
from app.db.database import get_session
from app.models.models import Order, Project, User, Product, DeliveryZone, OrderItem, Notification, Review, Payment, ClientPhoto, Category, Frame, ProjectPhoto, SiteSettings
from app.schemas.schemas import (
    OrderOut, OrderDetailOut, ProductOut, ProductCreate, DeliveryZoneOut, DeliveryZoneCreate,
    CategoryCreate, CategoryOut, FrameCreate, FrameOut, SiteSettingsOut, SiteSettingsBase
)
from app.core.config import settings
from app.api.v1.endpoints.client.auth import get_current_user
from app.services.pdf_service import PdfService
from app.services.image_service import ImageService
from datetime import datetime, date, timedelta
import os
import zipfile
import io
from fastapi.responses import FileResponse, Response

router = APIRouter()

@router.get("/test-admin")
def test_admin():
    print("DEBUG: /test-admin endpoint reached")
    return {"message": "Admin router is active and reloaded"}

def check_admin(user: User = Depends(get_current_user)):
    # Simple admin check: email ends with @admin.com or name is "admin"
    if not (user.role == 'admin' or user.is_superuser):
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return user

@router.get("/stats")
def get_stats(
    period: str = Query("day", enum=["day", "week", "month", "year", "all"]),
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    print(f"DEBUG: get_stats called with period={period}")
    now = datetime.utcnow()
    # Define start_date and prev_start_date for growth comparison
    if period == "day":
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        prev_start_date = start_date - timedelta(days=1)
        prev_end_date = start_date
    elif period == "week":
        start_date = now - timedelta(days=now.weekday())
        start_date = start_date.replace(hour=0, minute=0, second=0, microsecond=0)
        prev_start_date = start_date - timedelta(days=7)
        prev_end_date = start_date
    elif period == "month":
        start_date = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        # Approximate previous month as 30 days for simplicity in calculation
        prev_start_date = start_date - timedelta(days=30)
        prev_end_date = start_date
    elif period == "year":
        start_date = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        prev_start_date = start_date - timedelta(days=365)
        prev_end_date = start_date
    elif period == "all":
        # Far in the past to include everything
        start_date = datetime(2000, 1, 1)
        prev_start_date = datetime(1999, 1, 1)
        prev_end_date = start_date
    else:
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        prev_start_date = start_date - timedelta(days=1)
        prev_end_date = start_date

    def get_period_metrics(s_date, e_date=None):
        filters = [Order.created_at >= s_date, Order.status != "annulée"]
        if e_date:
            filters.append(Order.created_at < e_date)
        
        count = session.exec(select(func.count(Order.id)).where(and_(*filters))).first() or 0
        rev = session.exec(select(func.sum(Order.total_amount)).where(and_(*filters))).first() or 0
        return count, float(rev or 0)

    # Simple scalar queries
    orders_count, revenue = get_period_metrics(start_date)
    prev_orders_count, prev_revenue = get_period_metrics(prev_start_date, prev_end_date)
    
    def calculate_growth(current, previous):
        if previous == 0:
            return 100 if current > 0 else 0
        return round(((current - previous) / previous) * 100, 1)

    revenue_growth = calculate_growth(revenue, prev_revenue)
    orders_growth = calculate_growth(orders_count, prev_orders_count)
    pending_orders = session.exec(select(func.count(Order.id)).where(Order.status.in_(["pending", "en cours"]))).first() or 0
    total_clients = session.exec(select(func.count(User.id))).first() or 0
    
    new_clients = session.exec(select(func.count(User.id)).where(User.created_at >= (now - timedelta(days=30)))).first() or 0
    prev_new_clients = session.exec(select(func.count(User.id)).where(
        and_(User.created_at >= (now - timedelta(days=60)), User.created_at < (now - timedelta(days=30)))
    )).first() or 0
    clients_growth = calculate_growth(new_clients, prev_new_clients)
    
    recent_orders_raw = session.exec(select(Order).order_by(Order.created_at.desc()).limit(5)).all()
    recent_orders = [o.model_dump() for o in recent_orders_raw]

    # Optimized Trends Calculation
    trend_days = 30 if period in ["month", "year", "all"] else 7
    cutoff_date = now - timedelta(days=trend_days)
    
    # Query all valid orders within the timeframe ONCE
    valid_orders = session.exec(
        select(Order).where(and_(Order.created_at >= cutoff_date, Order.status != "annulée"))
    ).all()
    
    # Parse in python (much faster than 60 SQLite queries)
    day_stats = {}
    for i in range(trend_days):
        d = (now - timedelta(days=i)).strftime('%Y-%m-%d')
        day_stats[d] = {"orders": 0, "revenue": 0.0}
        
    for o in valid_orders:
        d_str = o.created_at.strftime('%Y-%m-%d')
        if d_str in day_stats:
            day_stats[d_str]["orders"] += 1
            day_stats[d_str]["revenue"] += float(o.total_amount)
            
    fr_days_map = {0: 'Lun', 1: 'Mar', 2: 'Mer', 3: 'Jeu', 4: 'Ven', 5: 'Sam', 6: 'Dim'}
    labels = []
    orders_trend = []
    revenue_trend = []
    
    for i in range(trend_days - 1, -1, -1):
        target_date = now - timedelta(days=i)
        d_str = target_date.strftime('%Y-%m-%d')
        
        if trend_days > 7:
            if i % 7 == 0 or i == 0 or i == trend_days - 1:
                labels.append(target_date.strftime('%d/%m'))
            else:
                labels.append("")
        else:
            labels.append(fr_days_map[target_date.weekday()])
            
        orders_trend.append(day_stats[d_str]["orders"])
        revenue_trend.append(day_stats[d_str]["revenue"])

    trends = {
        "labels": labels,
        "orders": orders_trend,
        "revenue": revenue_trend,
        "period_info": period 
    }

    return {
        "orders_count": orders_count,
        "revenue": revenue,
        "pending_orders": pending_orders,
        "total_clients": total_clients,
        "revenue_growth": revenue_growth,
        "orders_growth": orders_growth,
        "clients_growth": clients_growth,
        "trends": trends,
        "recent_orders": recent_orders
    }


@router.get("/orders", response_model=List[OrderOut])
def get_all_orders(
    period: str = Query("all", enum=["all", "day", "week", "month", "year"]),
    payment_method: Optional[str] = None,
    status: Optional[str] = None,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    query = select(Order)
    
    if period != "all":
        now = datetime.utcnow()
        if period == "day":
            start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "week":
            start_date = now - timedelta(days=now.weekday())
            start_date = start_date.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "month":
            start_date = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        elif period == "year":
            start_date = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        query = query.where(Order.created_at >= start_date)

    if payment_method:
        query = query.where(Order.payment_method == payment_method)
    if status:
        query = query.where(Order.status == status)
    
    orders = session.exec(query.order_by(Order.created_at.desc())).all()
    return orders

@router.get("/orders/{order_id}", response_model=OrderDetailOut)
def get_order_details(
    order_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.patch("/orders/{order_id}/status")
def update_order_status(
    order_id: int,
    status: str,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    db_order = session.get(Order, order_id)
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    db_order.status = status
    session.add(db_order)
    session.commit()
    session.refresh(db_order)
    return db_order

@router.patch("/orders/{order_id}/payment-status")
def update_order_payment_status(
    order_id: str,
    payment_status: str = Query(...),
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    """
    Met à jour le statut de paiement d'une commande.
    Supporte l'ID numérique (int) ou le code de commande (e.g. ORD-NPNDPGT7).
    """
    print(f"DEBUG: update_order_payment_status called for order_id={order_id}, new_status={payment_status}")
    
    # 1. Recherche de la commande
    db_order = None
    clean_id = order_id.strip()
    
    if clean_id.isdigit():
        db_order = session.get(Order, int(clean_id))
    
    if not db_order:
        db_order = session.exec(select(Order).where(Order.order_code == order_id)).first()

    if not db_order:
        raise HTTPException(status_code=404, detail=f"Commande '{order_id}' non trouvée")
    
    # 2. Mise à jour du statut
    db_order.payment_status = payment_status
    session.add(db_order)
    
    # 3. Synchronisation avec les enregistrements de paiement
    # On marque les paiements comme confirmés si le statut de la commande est validé
    payments = session.exec(select(Payment).where(Payment.order_id == db_order.id)).all()
    for p in payments:
        p.status = "confirmé" if payment_status == "confirmé" else "échoué"
        session.add(p)
        
    # 4. Envoi d'une notification à l'utilisateur (optionnel mais recommandé)
    try:
        notification = Notification(
            user_id=db_order.user_id,
            title="Paiement Confirmé",
            message=f"Votre paiement pour la commande {db_order.order_code} a été confirmé par l'administrateur.",
            is_read=False
        )
        session.add(notification)
    except:
        pass # Ne pas bloquer si les notifications échouent
        
    session.commit()
    session.refresh(db_order)
    print(f"DEBUG: Payment status updated successfully for order {db_order.id}")
    return db_order

# Categories Management
@router.get("/categories", response_model=List[CategoryOut])
def get_categories(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    return session.exec(select(Category)).all()

@router.post("/categories", response_model=CategoryOut)
def create_category(category: CategoryCreate, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_category = Category.from_orm(category)
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

@router.put("/categories/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, category: CategoryCreate, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_category = session.get(Category, category_id)
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    for key, value in category.dict().items():
        setattr(db_category, key, value)
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

@router.delete("/categories/{category_id}")
def delete_category(category_id: int, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_category = session.get(Category, category_id)
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Check if category has frames
    frames_count = session.exec(select(func.count(Frame.id)).where(Frame.category_id == category_id)).first()
    if frames_count > 0:
        raise HTTPException(status_code=400, detail="Cannot delete category with associated frames. Delete or reassign frames first.")
    
    session.delete(db_category)
    session.commit()
    return {"message": "Category deleted successfully"}

# Products (Frames) Management
@router.get("/products", response_model=List[FrameOut])
def get_frames(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    # In the admin app, "Products" are actually "Frames"
    return session.exec(select(Frame)).all()

@router.post("/products", response_model=FrameOut)
def create_frame(frame: FrameCreate, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_frame = Frame.from_orm(frame)
    session.add(db_frame)
    session.commit()
    session.refresh(db_frame)
    return db_frame

@router.put("/products/{frame_id}", response_model=FrameOut)
def update_frame(frame_id: int, frame: FrameCreate, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_frame = session.get(Frame, frame_id)
    if not db_frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    for key, value in frame.dict().items():
        setattr(db_frame, key, value)
    session.add(db_frame)
    session.commit()
    session.refresh(db_frame)
    return db_frame

@router.delete("/products/{frame_id}")
def delete_frame(frame_id: int, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_frame = session.get(Frame, frame_id)
    if not db_frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    
    session.delete(db_frame)
    session.commit()
    return {"message": "Frame deleted successfully"}

# Delivery Zones Management
@router.get("/zones", response_model=List[DeliveryZoneOut])
def get_zones(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    return session.exec(select(DeliveryZone)).all()

@router.post("/zones", response_model=DeliveryZoneOut)
def create_zone(zone: DeliveryZoneCreate, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    db_zone = DeliveryZone.from_orm(zone)
    session.add(db_zone)
    session.commit()
    session.refresh(db_zone)
    return db_zone

# Clients Management
@router.get("/clients")
def get_clients(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    # optimized query to get user and order count in one go
    # Subquery for order counts
    order_count_sub = select(
        Order.user_id, 
        func.count(Order.id).label("total_orders")
    ).group_by(Order.user_id).subquery()

    # Join User with order counts
    statement = select(User, order_count_sub.c.total_orders).outerjoin(
        order_count_sub, User.id == order_count_sub.c.user_id
    )
    
    results = session.exec(statement).all()
    
    final_result = []
    for user, order_count in results:
        final_result.append({
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "unique_code": getattr(user, "unique_code", None) or "N/A",
            "phone": user.phone_number or "N/A",
            "is_active": True if user.is_active in [True, 1, "1"] else False,
            "order_count": order_count or 0,
            "created_at": user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else datetime.utcnow().isoformat()
        })
    return final_result

@router.delete("/clients/{client_id}")
def delete_client(client_id: int, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    client = session.get(User, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    
    if client.is_superuser or client.role == "admin":
        raise HTTPException(status_code=403, detail="Cannot delete an administrator")

    # 1. Delete Notifications
    notifications = session.exec(select(Notification).where(Notification.user_id == client_id)).all()
    for n in notifications:
        session.delete(n)

    # 2. Delete Reviews
    reviews = session.exec(select(Review).where(Review.user_id == client_id)).all()
    for r in reviews:
        session.delete(r)

    # 3. Delete Orders & Related
    orders = session.exec(select(Order).where(Order.user_id == client_id)).all()
    for order in orders:
        # Delete Payments
        payments = session.exec(select(Payment).where(Payment.order_id == order.id)).all()
        for p in payments:
            session.delete(p)
        
        # Delete Items
        items = session.exec(select(OrderItem).where(OrderItem.order_id == order.id)).all()
        for item in items:
            # Delete client photos
            c_photos = session.exec(select(ClientPhoto).where(ClientPhoto.order_item_id == item.id)).all()
            for cp in c_photos:
                session.delete(cp)
            session.delete(item)
        
        session.delete(order)

    # 4. Delete Projects & Projects Photos
    projects = session.exec(select(Project).where(Project.user_id == client_id)).all()
    for project in projects:
        photos = session.exec(select(ProjectPhoto).where(ProjectPhoto.project_id == project.id)).all()
        for photo in photos:
            session.delete(photo)
        session.delete(project)

    # 5. Finally delete the user
    session.delete(client)
    session.commit()
    return {"message": "Client and all associated data deleted successfully"}

@router.patch("/clients/{client_id}/moderate")
def moderate_client(client_id: int, is_active: bool, session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    client = session.get(User, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    client.is_active = is_active
    session.add(client)
    session.commit()
    return client

@router.get("/orders/{order_id}/pdf")
def get_order_pdf(
    order_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    pdf_filename = f"order_{order.id}.pdf"
    pdf_path = os.path.join("uploads", pdf_filename)
    
    # Check if PdfService exists and has the method
    try:
        PdfService.generate_order_pdf(order, pdf_path)
    except Exception as e:
         # Generic error if service fails
         raise HTTPException(status_code=500, detail=str(e))
    
    return FileResponse(pdf_path, filename=pdf_filename, media_type="application/pdf")

@router.get("/orders/{order_id}/photos/download")
def download_order_photos(
    order_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Get all client photos for this order
    items = session.exec(select(OrderItem).where(OrderItem.order_id == order.id)).all()
    
    photos = []
    for item in items:
        client_photos = session.exec(select(ClientPhoto).where(ClientPhoto.order_item_id == item.id)).all()
        photos.extend(client_photos)
        
    if not photos:
        raise HTTPException(status_code=404, detail="Aucune photo trouvée pour cette commande.")
        
    # Create an in-memory zip file
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for i, photo in enumerate(photos):
            # Resolve the local file path
            clean_path = photo.file_path.lstrip('/')
            
            # Possible paths (admin and client might share DB but have different upload dirs)
            file_to_read = clean_path
            if not os.path.exists(file_to_read):
                if not file_to_read.startswith('uploads'):
                    file_to_read = os.path.join('uploads', clean_path)
            
            if not os.path.exists(file_to_read):
                alt_path = os.path.join('..', '..', '..', 'client-app', 'backend', 'uploads', os.path.basename(clean_path))
                if os.path.exists(alt_path):
                    file_to_read = alt_path

            if os.path.exists(file_to_read):
                ext = os.path.splitext(file_to_read)[1]
                if not ext:
                    ext = ".jpg"
                filename = f"photo_item_{photo.order_item_id}_pos_{photo.position}_{i}{ext}"
                zip_file.write(file_to_read, arcname=filename)
            else:
                # Add a text file indicating the missing file
                zip_file.writestr(f"missing_photo_{photo.id}.txt", f"Fichier introuvable sur le serveur: {photo.file_path}")
                
    zip_buffer.seek(0)
    
    return Response(
        content=zip_buffer.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename=order_{order.order_code}_photos.zip", "Access-Control-Expose-Headers": "Content-Disposition"}
    )

@router.get("/promos")
def get_promos(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    # Currently returning empty list, to be implemented fully with Promo model
    return []

@router.post("/upload-simulation-photo")
async def upload_simulation_photo(
    file: UploadFile = File(...),
    admin: User = Depends(check_admin)
):
    """
    Endpoint for admins to upload frame simulation photos.
    Returns the URL to be stored in Frame.substitution_photo_url.
    """
    try:
        file_path = await ImageService.save_upload(file)
        # Return the relative path that can be accessed via /uploads/ static mount
        return {"url": f"/uploads/{os.path.basename(file_path)}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")

@router.get("/settings", response_model=SiteSettingsOut)
def get_settings(session: Session = Depends(get_session), admin: User = Depends(check_admin)):
    settings = session.exec(select(SiteSettings)).first()
    if not settings:
        # Create default settings if none exist
        settings = SiteSettings(
            site_name="yourpic",
            contact_email="admin@yourpic.com",
            contact_phone="+237",
            contact_address="Cameroun"
        )
        session.add(settings)
        session.commit()
        session.refresh(settings)
    return settings

@router.put("/settings", response_model=SiteSettingsOut)
def update_settings(
    settings_in: SiteSettingsBase,
    session: Session = Depends(get_session),
    admin: User = Depends(check_admin)
):
    settings = session.exec(select(SiteSettings)).first()
    if not settings:
        settings = SiteSettings()
    
    for key, value in settings_in.dict().items():
        setattr(settings, key, value)
    
    session.add(settings)
    session.commit()
    session.refresh(settings)
    return settings
