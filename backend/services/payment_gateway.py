import random
import string
import os
from datetime import datetime
from pymesomb.operations import PaymentOperation
from pymesomb.utils import RandomGenerator

class PaymentGateway:
    @staticmethod
    def process_mesomb_payment(phone: str, amount: float, operator: str, order_id: str):
        # MeSomb Integration
        app_key = os.getenv("MESOMB_APP_KEY", "<application_key>")
        access_key = os.getenv("MESOMB_ACCESS_KEY", "<access_key>")
        secret_key = os.getenv("MESOMB_SECRET_KEY", "<secret_key>")
        
        operation = PaymentOperation(app_key, access_key, secret_key)
        
        try:
            response = operation.make_collect({
                'amount': amount,
                'service': operator.upper(), # 'MTN' or 'ORANGE'
                'payer': phone,
                'date': datetime.now(),
                'nonce': RandomGenerator.nonce(),
                'trxID': order_id
            })
            
            is_success = response.is_operation_success() and response.is_transaction_success()
            transaction_id = response.transaction.pk if is_success else None
            
            return {
                "success": is_success,
                "transaction_id": transaction_id,
                "message": "Paiement MeSomb réussi" if is_success else f"Échec: {response.message}"
            }
        except Exception as e:
            return {
                "success": False,
                "transaction_id": None,
                "message": f"Erreur système MeSomb: {str(e)}"
            }

    @staticmethod
    def create_stripe_payment_intent(amount: float):
        # Stripe Integration Placeholder
        # Would return client_secret for frontend
        return {
            "client_secret": "pi_fake_secret_" + "".join(random.choices(string.ascii_lowercase + string.digits, k=24)),
            "amount": amount
        }

    @staticmethod
    def detect_operator(phone: str):
        # Cameroon prefixes
        if phone.startswith("+237"): phone = phone[4:]
        if phone.startswith("69") or any(phone.startswith(f"65{i}") for i in range(5, 10)):
            return "Orange"
        return "MTN"
