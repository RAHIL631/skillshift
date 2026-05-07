"""
JWT service: create, verify, and blacklist access and refresh tokens.

Tokens contain a `jti` (JWT ID) claim for per-token revocation via Redis.
"""
import os
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from jose import JWTError, jwt

# ─── Configuration ────────────────────────────────────────────────────────────
SECRET_KEY: str = os.environ.get("JWT_SECRET", "rahil_reskilling_secure_2026")
ALGORITHM: str = os.environ.get("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.environ.get("REFRESH_TOKEN_EXPIRE_DAYS", "30"))

# Token type discriminators stored in the `type` claim
_TYPE_ACCESS = "access"
_TYPE_REFRESH = "refresh"
_TYPE_EMAIL_VERIFY = "email_verify"
_TYPE_PASSWORD_RESET = "password_reset"

# Redis key prefix for blacklisted JTIs
_BLACKLIST_PREFIX = "jti:blacklist:"


def _redis() -> aioredis.Redis:
    """Return an async Redis client from the REDIS_URL environment variable."""
    url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    return aioredis.from_url(url, decode_responses=True)


# ─── Token creation ───────────────────────────────────────────────────────────

def create_access_token(
    user_id: str,
    role: str,
    expires_minutes: Optional[int] = None,
) -> str:
    """
    Create a signed JWT access token.

    Args:
        user_id: The user's UUID (stored as `sub`).
        role: Platform role ('worker', 'employer', 'admin').
        expires_minutes: Override default TTL.

    Returns:
        Signed JWT string.
    """
    ttl = expires_minutes or ACCESS_TOKEN_EXPIRE_MINUTES
    expire = datetime.now(tz=timezone.utc) + timedelta(minutes=ttl)
    payload = {
        "sub": str(user_id),
        "role": role,
        "type": _TYPE_ACCESS,
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(tz=timezone.utc),
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_refresh_token(
    user_id: str,
    expires_days: Optional[int] = None,
) -> str:
    """
    Create a signed JWT refresh token with a longer TTL.

    Args:
        user_id: The user's UUID.
        expires_days: Override default TTL.

    Returns:
        Signed JWT string.
    """
    ttl_days = expires_days or REFRESH_TOKEN_EXPIRE_DAYS
    expire = datetime.now(tz=timezone.utc) + timedelta(days=ttl_days)
    payload = {
        "sub": str(user_id),
        "type": _TYPE_REFRESH,
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(tz=timezone.utc),
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_email_verify_token(user_id: str) -> str:
    """
    Create a short-lived token for email address verification (24 hours).

    Args:
        user_id: The user's UUID.

    Returns:
        Signed JWT string.
    """
    expire = datetime.now(tz=timezone.utc) + timedelta(hours=24)
    payload = {
        "sub": str(user_id),
        "type": _TYPE_EMAIL_VERIFY,
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(tz=timezone.utc),
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_password_reset_token(user_id: str) -> str:
    """
    Create a one-time token for password reset (1 hour TTL).

    Args:
        user_id: The user's UUID.

    Returns:
        Signed JWT string.
    """
    expire = datetime.now(tz=timezone.utc) + timedelta(hours=1)
    payload = {
        "sub": str(user_id),
        "type": _TYPE_PASSWORD_RESET,
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(tz=timezone.utc),
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ─── Token verification ───────────────────────────────────────────────────────

async def verify_token(token: str, expected_type: str = _TYPE_ACCESS) -> dict:
    """
    Decode and validate a JWT token.

    Checks:
    - Valid signature
    - Not expired
    - Correct token type
    - Not blacklisted in Redis

    Args:
        token: Raw JWT string.
        expected_type: One of 'access', 'refresh', 'email_verify', 'password_reset'.

    Returns:
        Decoded payload dict.

    Raises:
        HTTPException 401 if any check fails.
    """
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail={
            "type": "https://reskillingos.com/errors/invalid-token",
            "title": "Invalid or Expired Token",
            "status": 401,
            "detail": "The provided token is invalid, expired, or has been revoked.",
        },
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise credentials_exc

    if payload.get("type") != expected_type:
        raise credentials_exc

    jti = payload.get("jti")
    if jti and await is_token_blacklisted(jti):
        raise credentials_exc

    return payload


async def verify_access_token(token: str) -> dict:
    """Convenience wrapper for access token verification."""
    return await verify_token(token, expected_type=_TYPE_ACCESS)


async def verify_refresh_token(token: str) -> dict:
    """Convenience wrapper for refresh token verification."""
    return await verify_token(token, expected_type=_TYPE_REFRESH)


async def verify_email_token(token: str) -> dict:
    """Convenience wrapper for email verification token."""
    return await verify_token(token, expected_type=_TYPE_EMAIL_VERIFY)


async def verify_reset_token(token: str) -> dict:
    """Convenience wrapper for password reset token."""
    return await verify_token(token, expected_type=_TYPE_PASSWORD_RESET)


# ─── Token blacklisting ───────────────────────────────────────────────────────

async def blacklist_token(jti: str, ttl_seconds: int) -> None:
    """
    Blacklist a token JTI in Redis until it would naturally expire.

    Args:
        jti: The JWT ID claim from the token payload.
        ttl_seconds: How long to keep the entry in Redis (= remaining token lifetime).
    """
    async with _redis() as r:
        await r.setex(f"{_BLACKLIST_PREFIX}{jti}", ttl_seconds, "1")


async def is_token_blacklisted(jti: str) -> bool:
    """
    Check whether a JTI has been blacklisted.

    Args:
        jti: The JWT ID claim.

    Returns:
        True if the token is revoked.
    """
    async with _redis() as r:
        return await r.exists(f"{_BLACKLIST_PREFIX}{jti}") > 0


async def blacklist_token_from_raw(raw_token: str) -> None:
    """
    Blacklist a token given its raw JWT string.

    Decodes without verifying expiry so we can blacklist slightly-expired tokens
    during logout grace periods.

    Args:
        raw_token: The JWT string to revoke.
    """
    try:
        payload = jwt.decode(
            raw_token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"verify_exp": False},
        )
        jti = payload.get("jti")
        exp = payload.get("exp")
        if jti and exp:
            remaining = int(exp - datetime.now(tz=timezone.utc).timestamp())
            if remaining > 0:
                await blacklist_token(jti, remaining)
    except JWTError:
        pass  # Already invalid; nothing to do
