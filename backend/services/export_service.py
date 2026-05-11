import csv
import io
from typing import List, Dict

class ExportService:
    @staticmethod
    def generate_csv(data: List[Dict], fieldnames: List[str]) -> str:
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        for row in data:
            # Flatten or filter data if needed
            writer.writerow({k: row.get(k, "") for k in fieldnames})
        return output.getvalue()

    @staticmethod
    def export_clients(clients):
        data = [
            {
                "ID": c.id, 
                "Nom": c.name, 
                "Email": c.email, 
                "Code": c.unique_code, 
                "Inscrit_le": c.created_at.strftime("%Y-%m-%d")
            } for c in clients
        ]
        return ExportService.generate_csv(data, ["ID", "Nom", "Email", "Code", "Inscrit_le"])

    @staticmethod
    def export_orders(orders):
        data = [
            {
                "Code": o.code,
                "Client": o.user.name if o.user else "N/A",
                "Montant": o.total_amount,
                "Statut": o.status,
                "Date": o.created_at.strftime("%Y-%m-%d")
            } for o in orders
        ]
        return ExportService.generate_csv(data, ["Code", "Client", "Montant", "Statut", "Date"])
