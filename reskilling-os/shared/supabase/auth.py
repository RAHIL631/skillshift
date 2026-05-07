from fastapi import Request, HTTPException, Depends
from shared.supabase.client import get_supabase_client
from gotrue.errors import AuthError

async def get_current_user(request: Request):
    """
    FastAPI dependency to verify Supabase JWT and return user details.
    Expected header: Authorization: Bearer <JWT>
    """
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    token = auth_header.split(" ")[1]
    supabase = get_supabase_client()
    
    try:
        # Verify token with Supabase Auth
        user = supabase.auth.get_user(token)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        # Attach user to request state for other middlewares/routes
        request.state.user_token = token
        request.state.user_id = user.user.id
        request.state.user_email = user.user.email
        
        return user.user
    except AuthError as e:
        raise HTTPException(status_code=401, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal auth error")
