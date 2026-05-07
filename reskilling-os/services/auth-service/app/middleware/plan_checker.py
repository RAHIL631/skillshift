from functools import wraps
from fastapi import HTTPException, Request, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import Subscription

PLAN_HIERARCHY = {
    'free': 0,
    'pro': 1,
    'career': 2,
    'enterprise': 3
}

def require_plan(minimum_plan: str):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # In a real app, we'd get user_id from the JWT token in Request
            request: Request = kwargs.get('request')
            if not request:
                # Handle cases where request isn't explicitly passed
                pass
                
            user_id = getattr(request.state, 'user_id', None)
            if not user_id:
                 raise HTTPException(status_code=401, detail="Authentication required")

            db: Session = next(get_db())
            sub = db.query(Subscription).filter(Subscription.user_id == user_id).first()
            
            user_plan = sub.plan_id if sub else 'free'
            
            if PLAN_HIERARCHY.get(user_plan, 0) < PLAN_HIERARCHY.get(minimum_plan, 0):
                raise HTTPException(
                    status_code=402, 
                    detail=f"Subscription to {minimum_plan} plan required"
                )
            
            return await func(*args, **kwargs)
        return wrapper
    return decorator
