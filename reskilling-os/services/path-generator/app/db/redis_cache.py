import os
import redis.asyncio as redis

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/2")
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

async def get_cache(key: str) -> str:
    return await redis_client.get(key)

async def set_cache(key: str, value: str, expire_seconds: int = 604800) -> None:
    # Default TTL is 7 days (604800 seconds)
    await redis_client.set(key, value, ex=expire_seconds)
