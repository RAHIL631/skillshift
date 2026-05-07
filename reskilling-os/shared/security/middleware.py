import re
import bleach
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

class SecurityMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 1. ENFORCE PAYLOAD LIMIT (1MB)
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > 1 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Payload too large (>1MB)")

        # 2. VALIDATE CONTENT-TYPE (Prevent unexpected parsing)
        if request.method in ["POST", "PUT", "PATCH"]:
            content_type = request.headers.get("content-type", "")
            if not any(t in content_type for t in ["application/json", "multipart/form-data"]):
                raise HTTPException(status_code=415, detail="Unsupported Content-Type")

        response = await call_next(request)

        # 3. ADD SECURITY HEADERS
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; object-src 'none';"
        
        return response

def sanitize_input(value: str) -> str:
    """Strip HTML from string inputs using bleach."""
    if not isinstance(value, str):
        return value
    return bleach.clean(value, tags=[], attributes={}, strip=True)

async def sanitize_request_body(request: Request):
    """Utility to sanitize all string fields in JSON body."""
    if request.method in ["POST", "PUT", "PATCH"]:
        try:
            body = await request.json()
            return _sanitize_recursive(body)
        except:
            return None

def _sanitize_recursive(data):
    if isinstance(data, dict):
        return {k: _sanitize_recursive(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [_sanitize_recursive(i) for i in data]
    elif isinstance(data, str):
        return sanitize_input(data)
    return data
