from fastapi import APIRouter
from app.db.clickhouse import get_ch_client

router = APIRouter()

@router.get("/displacement")
async def gov_displacement_rates():
    """Extract macro role displacement risks observed across the platform."""
    client = await get_ch_client()
    
    # Find the latest risk score recorded for every role
    stmt = """
        SELECT
            JSONExtractString(properties, 'role_name') as role_name,
            avg(toFloat64(JSONExtractString(properties, 'displacement_risk_score'))) as avg_risk_score
        FROM events
        WHERE event_type = 'risk.score.calculated'
        GROUP BY role_name
        ORDER BY avg_risk_score DESC
        LIMIT 50
    """
    res = await client.fetch(stmt)
    return {"displacement_risks": [dict(r) for r in res]}
    
@router.get("/outcomes")
async def gov_reskilling_outcomes():
    """Aggregates outcomes: how many users actually got matched to jobs? """
    client = await get_ch_client()
    
    stmt = """
        SELECT 
            count(DISTINCT user_id) as unique_users_matched,
            avg(toFloat64(JSONExtractString(properties, 'match_score'))) as avg_hiring_match_score
        FROM events
        WHERE event_type = 'job.match.found'
    """
    res = await client.fetch(stmt)
    return {"reskilling_outcomes": [dict(r) for r in res]}
