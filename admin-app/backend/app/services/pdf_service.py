from fpdf import FPDF
import os
from app.models.models import Order
from datetime import datetime

class PdfService:
    @staticmethod
    def generate_order_pdf(order: Order, output_path: str):
        pdf = FPDF()
        pdf.add_page()
        
        # Header
        pdf.set_font("helvetica", "B", 24)
        pdf.set_text_color(212, 163, 115) # Yourpic Brand Color
        pdf.cell(0, 20, "Yourpic.", ln=True, align="C")
        
        pdf.set_font("helvetica", "I", 12)
        pdf.set_text_color(107, 112, 92)
        pdf.cell(0, 10, "Saisissez le temps.", ln=True, align="C")
        
        pdf.ln(10)
        
        # Order Info
        pdf.set_text_color(0, 0, 0)
        pdf.set_font("helvetica", "B", 16)
        pdf.cell(0, 10, f"Commande #{order.id}", ln=True)
        
        pdf.set_font("helvetica", "", 11)
        pdf.cell(0, 8, f"Date: {order.created_at.strftime('%d/%m/%Y %H:%M')}", ln=True)
        pdf.cell(0, 8, f"Statut: {order.status}", ln=True)
        
        pdf.ln(10)
        
        # Customer Info
        pdf.set_font("helvetica", "B", 13)
        pdf.cell(0, 10, "Informations Client", ln=True)
        pdf.set_font("helvetica", "", 11)
        if order.user:
            pdf.cell(0, 8, f"Nom: {order.user.full_name}", ln=True)
            pdf.cell(0, 8, f"Email: {order.user.email}", ln=True)
            pdf.cell(0, 8, f"Tel: {getattr(order.user, 'phone_number', 'N/A')}", ln=True)
        
        pdf.ln(10)
        
        # Items Table
        pdf.set_font("helvetica", "B", 13)
        pdf.cell(0, 10, "Détails de la commande", ln=True)
        
        # Table Header
        pdf.set_fill_color(212, 163, 115)
        pdf.set_text_color(255, 255, 255)
        pdf.cell(100, 10, "Produit/Service", 1, 0, "C", True)
        pdf.cell(40, 10, "Format", 1, 0, "C", True)
        pdf.cell(40, 10, "Prix", 1, 1, "C", True)
        
        pdf.set_text_color(0, 0, 0)
        pdf.set_font("helvetica", "", 11)
        
        for item in order.items:
            product_name = item.product.name if item.product else "Service"
            dimensions = f"{item.width}x{item.height}cm" if item.width else "Standard"
            pdf.cell(100, 10, product_name, 1)
            pdf.cell(40, 10, dimensions, 1, 0, "C")
            pdf.cell(40, 10, f"{item.price_at_purchase:.2f}€", 1, 1, "C")
            
        pdf.ln(5)
        pdf.set_font("helvetica", "B", 13)
        pdf.cell(140, 10, "TOTAL", 0, 0, "R")
        pdf.cell(40, 10, f"{order.total_amount:.2f}€", 1, 1, "C")
        
        # Footer
        pdf.set_y(-30)
        pdf.set_font("helvetica", "I", 8)
        pdf.cell(0, 10, "Merci d'avoir choisi Yourpic pour immortaliser vos souvenirs.", ln=True, align="C")
        
        pdf.output(output_path)
