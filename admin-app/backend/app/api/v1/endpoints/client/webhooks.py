from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlmodel import Session, select
from app.db.database import get_session
from app.models.models import Order
import hmac
import hashlib
import os
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# MeSomb webhook secret (set this in your .env or backend config)
MESOMB_WEBHOOK_SECRET = os.getenv("MESOMB_WEBHOOK_SECRET", "your-mesomb-webhook-secret")


def verify_mesomb_signature(payload: bytes, signature: str) -> bool:
    """
    Verify that the webhook payload came from MeSomb by checking
    the HMAC-SHA256 signature.
    """
    if not signature:
        return False
    expected = hmac.new(
        MESOMB_WEBHOOK_SECRET.encode("utf-8"),
        payload,
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


@router.post("/mesomb/payment-notification", tags=["Webhooks"])
async def mesomb_payment_notification(
    request: Request,
    x_mesomb_signature: str = Header(None, alias="X-MeSomb-Signature"),
    session: Session = Depends(get_session)
):
    """
    Webhook called by MeSomb when an MTN or Orange Mobile Money payment
    is confirmed by the operator.

    MeSomb sends a POST to this URL with the transaction details.
    When status == 'SUCCESS', we automatically confirm the matching order.
    """
    raw_body = await request.body()

    # --- Signature verification (uncomment in production) ---
    # if not verify_mesomb_signature(raw_body, x_mesomb_signature or ""):
    #     raise HTTPException(status_code=403, detail="Invalid webhook signature")

    try:
        data = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    logger.info(f"[MeSomb Webhook] Received: {data}")

    # MeSomb sends a 'status' field: 'SUCCESS', 'FAILED', etc.
    transaction_status = data.get("status") or data.get("transaction", {}).get("status")
    order_code = data.get("reference") or data.get("external_id") or data.get("message", "").split(":")[-1].strip()

    if not order_code:
        logger.warning("[MeSomb Webhook] No order reference found in payload")
        return {"received": True, "action": "ignored", "reason": "no_reference"}

    if transaction_status != "SUCCESS":
        logger.info(f"[MeSomb Webhook] Payment not successful for {order_code}: {transaction_status}")
        return {"received": True, "action": "ignored", "reason": f"status={transaction_status}"}

    # Find the order by order_code
    order = session.exec(select(Order).where(Order.order_code == order_code)).first()

    if not order:
        logger.warning(f"[MeSomb Webhook] Order not found: {order_code}")
        return {"received": True, "action": "ignored", "reason": "order_not_found"}

    if order.payment_status == "confirmé":
        # Already confirmed — idempotent
        return {"received": True, "action": "already_confirmed"}

    # Confirm the payment
    order.payment_status = "confirmé"
    session.add(order)
    session.commit()
    session.refresh(order)

    logger.info(f"[MeSomb Webhook] ✅ Payment confirmed for order {order_code}")
    return {"received": True, "action": "confirmed", "order_code": order_code}
