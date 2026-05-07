from fastapi import APIRouter
from app.db.clickhouse import get_ch_client

router = APIRouter()

@router.get("/talent-pool")
async def employer_talent_pool():
    """Aggregates the total availability of skills across the entire platform."""
    client = await get_ch_client()
    
    stmt = """
        SELECT 
            skill_domain_name,
            count(DISTINCT user_id) as available_talent,
            avg(score) as avg_platform_score
        FROM skill_scores_history
        WHERE recorded_at >= now() - INTERVAL 90 DAY
        GROUP BY skill_domain_name
        ORDER BY available_talent DESC
        LIMIT 20
    """
    res = await client.fetch(stmt)
    return {"talent_pool": [dict(r) for r in res]}


@router.get("/market")
async def employer_market_benchmarks():
    """Role demand from the job market signals table."""
    client = await get_ch_client()
    
    stmt = """
        SELECT 
            role_name,
            count(*) as match_volume_30d,
            avg(value) as avg_match_score
        FROM job_market_signals
        WHERE metric = 'platform_match_generated' AND recorded_at >= now() - INTERVAL 30 DAY
        GROUP BY role_name
        ORDER BY match_volume_30d DESC
    """
    res = await client.fetch(stmt)
    return {"market_demand": [dict(r) for r in res]}
