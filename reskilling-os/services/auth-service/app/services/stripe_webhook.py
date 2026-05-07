import os
import stripe
import logging
from datetime import datetime
from fastapi import APIRouter, Request, Header, HTTPException, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import Subscription, User, Invoice

router = APIRouter(prefix="/billing", tags=["billing"])
logger = logging.getLogger(__name__)

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET")

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None)
):
    payload = await request.body()
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, WEBHOOK_SECRET
        )
    except Exception as e:
        logger.error(f"Webhook signature verification failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Invalid signature")

    db = next(get_db())
    
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        await handle_checkout_completed(session, db)
    elif event['type'] == 'customer.subscription.updated':
        subscription = event['data']['object']
        await sync_subscription(subscription, db)
    elif event['type'] == 'customer.subscription.deleted':
        subscription = event['data']['object']
        await handle_subscription_deleted(subscription, db)
    elif event['type'] == 'invoice.paid':
        invoice = event['data']['object']
        await handle_invoice_paid(invoice, db)
    
    return {"status": "success"}

async def handle_checkout_completed(session, db):
    user_id = session.get('client_reference_id')
    stripe_customer_id = session.get('customer')
    if user_id:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.stripe_customer_id = stripe_customer_id
            db.commit()

async def sync_subscription(stripe_sub, db):
    sub = db.query(Subscription).filter(
        Subscription.stripe_subscription_id == stripe_sub.id
    ).first()
    if sub:
        sub.status = stripe_sub.status
        sub.plan_id = stripe_sub['items']['data'][0]['plan']['metadata'].get('plan_name', 'pro')
        sub.current_period_end = datetime.fromtimestamp(stripe_sub.current_period_end)
        sub.cancel_at_period_end = stripe_sub.cancel_at_period_end
        db.commit()

async def handle_subscription_deleted(stripe_sub, db):
    sub = db.query(Subscription).filter(
        Subscription.stripe_subscription_id == stripe_sub.id
    ).first()
    if sub:
        sub.status = 'canceled'
        sub.plan_id = 'free'
        db.commit()

async def handle_invoice_paid(stripe_inv, db):
    # Record invoice and reset usage
    new_inv = Invoice(
        user_id=None, # find via stripe customer id
        stripe_invoice_id=stripe_inv.id,
        amount_paid_cents=stripe_inv.amount_paid,
        status=stripe_inv.status,
        invoice_url=stripe_inv.hosted_invoice_url,
        invoice_pdf=stripe_inv.invoice_pdf
    )
    db.add(new_inv)
    db.commit()
