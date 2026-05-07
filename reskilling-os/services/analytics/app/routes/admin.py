import json
from fastapi import APIRouter
from app.db.clickhouse import get_ch_client
from app.db.redis import get_redis

router = APIRouter()

@router.get("/platform")
async def admin_platform_summary():
    """High-level Active User Aggregations from ClickHouse."""
    client = await get_ch_client()
     
    stmt = """
        SELECT 
            count(DISTINCT user_id) as mau
        FROM events
        WHERE timestamp >= now() - INTERVAL 30 DAY
    """
    res = await client.fetch(stmt)
    return {"platform_metrics": dict(res[0])}

@router.get("/realtime")
async def admin_realtime():
    """Hits the Redis cached realtime string compiled by background worker."""
    redis = await get_redis()
    
    payload = await redis.get("cached_global_realtime_metrics")
    if not payload:
        return {"status": "Warming up caches..."}
        
    return json.loads(payload)

@router.get("/skill-demand")
async def admin_skill_demand(days: int = 30):
    client = await get_ch_client()
    stmt = f"""
         SELECT skill_domain_name, count(*) as assess_volume
         FROM skill_scores_history
         WHERE recorded_at >= now() - INTERVAL {days} DAY
         GROUP BY skill_domain_name
         ORDER BY assess_volume DESC LIMIT 10
    """
    res = await client.fetch(stmt)
    return {"trending_skills": [dict(r) for r in res]}
