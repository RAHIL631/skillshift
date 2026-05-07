import json
from typing import Any, Optional
import redis.asyncio as aioredis
from shared.utils.logger import get_logger

logger = get_logger("redis_client")


class RedisClient:
    """Async Redis client wrapper for caching and session management."""

    def __init__(self, url: str, db: int = 0):
        self.client = aioredis.from_url(url, db=db, decode_responses=True)
        logger.info(f"Redis client initialized with url={url}, db={db}")

    async def get(self, key: str) -> Optional[Any]:
        value = await self.client.get(key)
        if value:
            try:
                return json.loads(value)
            except json.JSONDecodeError:
                return value
        return None

    async def set(self, key: str, value: Any, ttl: Optional[int] = None) -> None:
        serialized = json.dumps(value) if not isinstance(value, str) else value
        if ttl:
            await self.client.setex(key, ttl, serialized)
        else:
            await self.client.set(key, serialized)

    async def delete(self, key: str) -> None:
        await self.client.delete(key)

    async def exists(self, key: str) -> bool:
        return await self.client.exists(key) > 0

    async def close(self) -> None:
        await self.client.aclose()
