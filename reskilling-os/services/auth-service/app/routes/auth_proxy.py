from fastapi import APIRouter, Depends, HTTPException
from shared.supabase.client import get_supabase_client
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/auth/proxy", tags=["auth-proxy"])

class UserSignup(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup")
async def signup(data: UserSignup):
    supabase = get_supabase_client()
    try:
        response = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password
        })
        return response
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(data: UserSignup):
    supabase = get_supabase_client()
    try:
        response = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password
        })
        return response
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@router.post("/logout")
async def logout(token: str):
    supabase = get_supabase_client()
    supabase.auth.sign_out(token)
    return {"message": "Logged out from Supabase"}
