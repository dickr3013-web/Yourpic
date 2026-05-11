from sqlmodel import Session
from ..models import Notification
from datetime import datetime

class NotificationService:
    @staticmethod
    def create_notification(session: Session, user_id: int, title: str, message: str, type: str = "info"):
        notification = Notification(
            user_id=user_id,
            title=title,
            message=message,
            type=type,
            created_at=datetime.utcnow()
        )
        session.add(notification)
        session.commit()
        return notification

    @staticmethod
    def send_welcome_email(email: str, unique_code: str):
        # Simulated email logic
        print(f"Sending welcome email to {email} with code {unique_code}")
        pass

    @staticmethod
    def notify_order_status(session: Session, user_id: int, order_code: str, status: str):
        title = "Mise à jour de votre commande"
        message = f"Votre commande {order_code} est maintenant : {status}"
        NotificationService.create_notification(session, user_id, title, message, type="order_update")
