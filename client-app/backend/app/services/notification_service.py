from sqlmodel import Session
from app.models.models import Notification
from app.db.database import engine

class NotificationService:
    @staticmethod
    def push_notification(user_id: int, title: str, message: str):
        with Session(engine) as session:
            notification = Notification(
                user_id=user_id,
                title=title,
                message=message
            )
            session.add(notification)
            session.commit()
            
    @staticmethod
    def notify_order_status_change(user_id: int, order_code: str, new_status: str):
        title = "Mise à jour de commande"
        message = f"Le statut de votre commande #{order_code} est passé à : {new_status}."
        NotificationService.push_notification(user_id, title, message)
        # TODO: Send real email here via SMTP if configured
