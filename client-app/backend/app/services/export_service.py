import csv
import io
from typing import List
from app.models.models import Order, User

class ExportService:
    @staticmethod
    def export_orders_to_csv(orders: List[Order]) -> str:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Code Commande", "Client", "Montant Total", "Statut", "Paiement", "Date"])
        
        for order in orders:
            writer.writerow([
                order.order_code,
                order.user.full_name if order.user else "N/A",
                f"{order.total_amount} FCFA",
                order.status,
                f"{order.payment_method} ({order.payment_status})",
                order.created_at.strftime("%d/%m/%Y %H:%M")
            ])
            
        return output.getvalue()

    @staticmethod
    def export_clients_to_csv(clients: List[User]) -> str:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["UID", "Nom Complet", "Email", "Téléphone", "Statut", "Date Inscription"])
        
        for client in clients:
            writer.writerow([
                client.unique_code,
                client.full_name,
                client.email,
                client.phone_number,
                "Actif" if client.is_active else "Bloqué",
                client.created_at.strftime("%d/%m/%Y")
            ])
            
        return output.getvalue()
