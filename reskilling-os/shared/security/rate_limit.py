import time
from fastapi import HTTPException, Request
from redis import Redis
import os

# Connect to Shared Redis
redis_client = Redis.from_url(os.getenv("REDIS_URL", "redis://localhost:6379"), decode_responses=True)

def rate_limit(key_prefix: str, limit: int, window_seconds: int):
    """
    Generic Rate Limiter using Fixed Window (standard production pattern).
    """
    def decorator(func):
        async def wrapper(*args, **kwargs):
            # Extract request from kwargs (FastAPI standard)
            request: Request = kwargs.get('request')
            if not request:
                return await func(*args, **kwargs)

            # Identification by IP or User ID (if available)
            client_ip = request.client.host
            user_id = getattr(request.state, "user_id", "anonymous")
            key = f"rate_limit:{key_prefix}:{user_id}:{client_ip}"

            current_time = int(time.time())
            window_key = f"{key}:{current_time // window_seconds}"

            count = redis_client.incr(window_key)
            if count == 1:
                redis_client.expire(window_key, window_seconds)

            if count > limit:
                raise HTTPException(
                    status_code=429, 
                    detail="Too many requests. Please try again later."
                )
            
            return await func(*args, **kwargs)
        return wrapper
    return decorator
