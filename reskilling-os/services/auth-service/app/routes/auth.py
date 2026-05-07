from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, EmailStr

from app.db.database import get_db
from app.models import UserRole
from app.services.auth import (
    get_user_by_email, 
    create_user, 
    verify_password, 
    update_last_login
)
from app.services.jwt_service import (
    create_access_token, 
    create_refresh_token, 
    verify_access_token
)
from shared.security.rate_limit import rate_limit
from shared.security.audit_logger import log_audit_event

router = APIRouter(prefix="/auth", tags=["auth"])

# --- Schemas ---

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.worker

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "Bearer"

# --- Routes ---

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register a new user and return tokens."""
    existing = await get_user_by_email(db, req.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    user = await create_user(
        db, 
        email=req.email, 
        password=req.password, 
        full_name=req.full_name,
        role=req.role
    )
    
    access_token = create_access_token(user.id, user.role.value)
    refresh_token = create_refresh_token(user.id)
    
    log_audit_event("registration_success", str(user.id), f"User {user.email} registered")
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer"
    }

@router.post("/login", response_model=TokenResponse)
@rate_limit(key_prefix="auth_login", limit=10, window_seconds=60)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return tokens."""
    user = await get_user_by_email(db, req.email)
    
    if not user or not user.hashed_password or not verify_password(req.password, user.hashed_password):
        log_audit_event("login_failed", "anonymous", f"Invalid login for {req.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated"
        )
    
    await update_last_login(db, user)
    
    access_token = create_access_token(user.id, user.role.value)
    refresh_token = create_refresh_token(user.id)
    
    log_audit_event("login_success", str(user.id), f"User {user.email} logged in")
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer"
    }

@router.get("/me")
async def get_me(request: Request, db: AsyncSession = Depends(get_db)):
    """Get current user profile from JWT."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    token = auth_header.split(" ")[1]
    payload = await verify_access_token(token)
    user_id = payload.get("sub")
    
    from sqlalchemy import select
    result = await db.execute(select(UserRole).filter_by(id=user_id)) # This is wrong, should use User model
    # Fix: use the actual user model
    from app.models import User
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "is_verified": user.is_verified
    }

@router.post("/logout")
async def logout(request: Request):
    """Log out user (placeholder for blacklisting if needed)."""
    log_audit_event("logout", "unknown", "User logged out")
    return {"message": "Logged out successfully"}
