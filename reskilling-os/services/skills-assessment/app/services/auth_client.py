"""
Client for communicating with the Central Auth Service to validate JWTs.
"""
import os
import httpx
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://auth-service:8000")
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    Validates the provided JWT via the Auth Service and returns the user object.
    
    Args:
        credentials: The Bearer token extracted from the Authorization header.
        
    Returns:
        dict: User data from the auth service (like id, email, role).
        
    Raises:
        HTTPException: if token is missing, invalid, or auth service is down.
    """
    token = credentials.credentials
    headers = {"Authorization": f"Bearer {token}"}
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(f"{AUTH_SERVICE_URL}/api/v1/auth/me", headers=headers, timeout=5.0)
            if response.status_code == 200:
                return response.json()
            elif response.status_code in (401, 403):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid or expired token",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            else:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Auth service returned unexpected status: {response.status_code}"
                )
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Auth service unavailable: {str(e)}"
            )
