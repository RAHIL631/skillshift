import asyncio
from datetime import datetime
from app.db.redis import get_redis

async def update_rolling_metrics_loop():
    """
    Background loop that runs every 60 seconds to perform heavier aggregations
    on Redis or preemptive caching for the 'Realtime' dashboard.
    """
    print("[RealTimeMetrics] Loop initialized.")
    while True:
        try:
            redis = await get_redis()
            today = datetime.utcnow().strftime("%Y-%m-%d")
            
            # Example aggregate: count the cardinality of today's SET of active users
            # and publish it to a simple string key that APIs can HIT endlessly with zero overhead.
            active_users_count = await redis.scard(f"active_users:{today}")
            await redis.set(f"cached_active_users_now", active_users_count)
            
            paths_started = await redis.get(f"paths_started:{today}") or 0
            certs_issued = await redis.get(f"certs_issued:{today}") or 0
            
            # Pack all realtime signals into one easily digestible JSON payload
            payload = {
                "timestamp": datetime.utcnow().isoformat(),
                "active_users_today": active_users_count,
                "paths_started_today": int(paths_started),
                "certs_issued_today": int(certs_issued)
            }
            
            await redis.set("cached_global_realtime_metrics", str(payload))
            
        except Exception as e:
            print(f"[RealTimeMetrics] Error doing background cache refresh: {e}")
        
        await asyncio.sleep(60)

