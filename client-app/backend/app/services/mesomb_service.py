from pymesomb.operations import PaymentOperation
from pymesomb.utils import RandomGenerator
from datetime import datetime
from app.core.config import settings

class MeSombService:
    @staticmethod
    def initiate_payment(amount: float, service: str, payer: str, trx_id: str):
        """
        service: 'MTN' or 'ORANGE'
        payer: phone number (e.g. '699981794')
        """
        operation = PaymentOperation(
            settings.MESOMB_APP_KEY, 
            settings.MESOMB_ACCESS_KEY, 
            settings.MESOMB_SECRET_KEY
        )
        
        try:
            response = operation.make_collect({
                'amount': int(amount),
                'service': service,
                'payer': payer,
                'date': datetime.now(),
                'nonce': RandomGenerator.nonce(),
                'trxID': trx_id
            })
            return response
        except Exception as e:
            print(f"MeSomb Error: {e}")
            return None
