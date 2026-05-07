import os
import redis.asyncio as redis

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/1")

# Create a global Redis connection pool
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

async def get_cache(key: str) -> str:
    """Retrieve a value from the Redis cache."""
    return await redis_client.get(key)

async def set_cache(key: str, value: str, expire_seconds: int = 86400) -> None:
    """Set a value in the Redis cache with a TTL (default 24h)."""
    await redis_client.set(key, value, ex=expire_seconds)
