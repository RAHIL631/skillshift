import os
import stripe
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, Subscription
from typing import List

router = APIRouter(prefix="/billing", tags=["billing"])
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

@router.post("/create-customer")
async def create_customer(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.stripe_customer_id:
        return {"customer_id": user.stripe_customer_id}
    
    customer = stripe.Customer.create(
        email=user.email,
        metadata={"user_id": str(user.id)}
    )
    user.stripe_customer_id = customer.id
    db.commit()
    return {"customer_id": customer.id}

@router.post("/subscribe")
async def create_subscription(
    user_id: str, 
    price_id: str, 
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.stripe_customer_id:
        raise HTTPException(status_code=400, detail="Customer not created")

    checkout_session = stripe.checkout.Session.create(
        customer=user.stripe_customer_id,
        payment_method_types=['card'],
        line_items=[{'price': price_id, 'quantity': 1}],
        mode='subscription',
        success_url=os.getenv("FRONTEND_URL") + "/billing/success",
        cancel_url=os.getenv("FRONTEND_URL") + "/billing/cancel",
        client_reference_id=str(user.id)
    )
    return {"checkout_url": checkout_session.url}

@router.post("/portal")
async def customer_portal(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.stripe_customer_id:
        raise HTTPException(status_code=400, detail="No stripe customer")
    
    session = stripe.billing_portal.Session.create(
        customer=user.stripe_customer_id,
        return_url=os.getenv("FRONTEND_URL") + "/billing"
    )
    return {"url": session.url}

@router.get("/subscription")
async def get_subscription(user_id: str, db: Session = Depends(get_db)):
    sub = db.query(Subscription).filter(Subscription.user_id == user_id).first()
    if not sub:
        return {"plan": "free", "status": "active"}
    return sub
