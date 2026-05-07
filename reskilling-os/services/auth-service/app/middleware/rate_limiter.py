"""
Redis-backed sliding-window rate limiter middleware for the auth service.

Limits:
  - Login:        5 attempts per minute per IP
  - Registration: 3 attempts per hour per IP
  - Password ops: 3 attempts per hour per IP

Uses the INCR + EXPIRE pattern (sliding-window approximation).
"""
import os
from typing import Optional

import redis.asyncio as aioredis
from fastapi import HTTPException, Request, status


def _redis() -> aioredis.Redis:
    """Return an async Redis client."""
    url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    return aioredis.from_url(url, decode_responses=True)


async def _check_rate_limit(
    key: str,
    limit: int,
    window_seconds: int,
    action: str,
) -> None:
    """
    Increment a Redis counter for the given key and raise 429 if the limit is exceeded.

    Uses INCR + EXPIRE for an efficient sliding-window approximation.

    Args:
        key: Redis key (e.g. "rl:login:127.0.0.1").
        limit: Maximum allowed requests within the window.
        window_seconds: Window size in seconds.
        action: Human-readable action name for the error message.

    Raises:
        HTTPException 429 if the rate limit is exceeded.
    """
    async with _redis() as r:
        count = await r.incr(key)
        if count == 1:
            # First hit — set expiry so the key auto-clears after the window
            await r.expire(key, window_seconds)
        if count > limit:
            ttl = await r.ttl(key)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "type": "https://reskillingos.com/errors/rate-limit-exceeded",
                    "title": "Rate Limit Exceeded",
                    "status": 429,
                    "detail": (
                        f"Too many {action} attempts. "
                        f"Please try again in {ttl} seconds."
                    ),
                },
                headers={"Retry-After": str(ttl)},
            )


def _client_ip(request: Request) -> str:
    """
    Extract the real client IP, respecting X-Forwarded-For set by Kong/nginx.

    Args:
        request: FastAPI request object.

    Returns:
        IP address string.
    """
    forwarded_for: Optional[str] = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # X-Forwarded-For may be a comma-separated list; take the first
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


# ─── Public rate-limit guards ─────────────────────────────────────────────────

async def rate_limit_login(request: Request) -> None:
    """
    Allow maximum 5 login attempts per minute per client IP.

    Args:
        request: Incoming FastAPI request (injected by Depends).

    Raises:
        HTTPException 429 on limit breach.
    """
    ip = _client_ip(request)
    await _check_rate_limit(
        key=f"rl:login:{ip}",
        limit=5,
        window_seconds=60,
        action="login",
    )


async def rate_limit_register(request: Request) -> None:
    """
    Allow maximum 3 registration attempts per hour per client IP.

    Args:
        request: Incoming FastAPI request (injected by Depends).

    Raises:
        HTTPException 429 on limit breach.
    """
    ip = _client_ip(request)
    await _check_rate_limit(
        key=f"rl:register:{ip}",
        limit=3,
        window_seconds=3600,
        action="registration",
    )


async def rate_limit_password(request: Request) -> None:
    """
    Allow maximum 3 password reset/forgot-password attempts per hour per IP.

    Args:
        request: Incoming FastAPI request (injected by Depends).

    Raises:
        HTTPException 429 on limit breach.
    """
    ip = _client_ip(request)
    await _check_rate_limit(
        key=f"rl:password:{ip}",
        limit=3,
        window_seconds=3600,
        action="password reset",
    )
