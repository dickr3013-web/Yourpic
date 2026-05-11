from pymesomb.operations import PaymentOperation
from pymesomb.utils import RandomGenerator
from datetime import datetime
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class PaymentService:
    @staticmethod
    async def collect_payment(amount: float, service: str, payer: str, nonce: str = None):
        """
        Collect money from a Mobile Money account (MTN or ORANGE).
        :param amount: Amount to collect
        :param service: 'MTN' or 'ORANGE'
        :param payer: Phone number of the payer (6XXXXXXXX)
        :param nonce: Optional unique nonce
        :return: MeSomb response object
        """
        try:
            # Initialize MeSomb operation with settings
            operation = PaymentOperation(
                settings.MESOMB_APP_KEY, 
                settings.MESOMB_ACCESS_KEY, 
                settings.MESOMB_SECRET_KEY
            )
            
            # Prepare payload
            payload = {
                'amount': float(amount),
                'service': service.upper(), # 'MTN' or 'ORANGE'
                'payer': payer,
                'date': datetime.now(),
                'nonce': nonce or RandomGenerator.nonce(),
                'trxID': nonce or RandomGenerator.nonce() # Use nonce as fallback trxID
            }
            
            logger.info(f"Initiating payment collect: {payload['amount']} {payload['service']} from {payload['payer']}")
            
            # Perform collection
            # Note: make_collect is blocking (synchronous)
            response = operation.make_collect(payload)
            
            return response
        except Exception as e:
            logger.error(f"MeSomb collect failed: {str(e)}")
            raise e

    @staticmethod
    def is_success(response):
        """
        Helper to check if both operation and transaction are successful.
        """
        return response.is_operation_success() and response.is_transaction_success()
