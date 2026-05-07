import uuid
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any

from app.db.clickhouse import get_ch_client

router = APIRouter()

@router.get("/overview")
async def worker_overview(user_id: uuid.UUID):
    """
    Get worker macroscopic stats (Skills velocity, path progress, events).
    """
    client = await get_ch_client()
    
    # 1. Total Learning Events (Past 30 days)
    events_stmt = f"""
        SELECT toDate(timestamp) as day, count(*) as count
        FROM events 
        WHERE user_id = '{user_id}' AND timestamp >= now() - INTERVAL 30 DAY
        GROUP BY day 
        ORDER BY day
    """
    events_res = await client.fetch(events_stmt)
    
    # 2. Latest known Displacement Risk 
    # (Extracting from events if it's the risk calc topic)
    risk_stmt = f"""
        SELECT properties 
        FROM events 
        WHERE user_id = '{user_id}' AND event_type = 'risk.score.calculated'
        ORDER BY timestamp DESC
        LIMIT 1
    """
    risk_res = await client.fetch(risk_stmt)
    latest_risk = 0
    if risk_res:
        import json
        props = json.loads(risk_res[0]['properties'])
        latest_risk = props.get('displacement_risk_score', 0)

    return {
        "user_id": str(user_id),
        "learning_activity_30d": [dict(r) for r in events_res],
        "current_displacement_risk": latest_risk
    }


@router.get("/skill-velocity")
async def worker_skill_velocity(user_id: uuid.UUID):
    """
    Analyze how fast the user's score in specific domains is improving over time.
    """
    client = await get_ch_client()
    
    stmt = f"""
        SELECT 
            skill_domain_name,
            arrayMap(x -> x, groupArray(toDate(recorded_at))) as dates,
            arrayMap(x -> x, groupArray(score)) as scores
        FROM skill_scores_history
        WHERE user_id = '{user_id}'
        GROUP BY skill_domain_name
    """
    res = await client.fetch(stmt)
    return {"skill_velocity": [dict(r) for r in res]}


@router.get("/vs-peers")
async def worker_vs_peers(user_id: uuid.UUID, role_target: str):
    """
    Compare current scores against the aggregated P75 scores of peers targeting the same role.
    """
    client = await get_ch_client()
    
    # Very simplified ClickHouse percentile query
    stmt = f"""
        SELECT 
            skill_domain_name,
            quantileExactExclusive(0.75)(score) as peer_p75_score
        FROM skill_scores_history
        GROUP BY skill_domain_name
    """
    res = await client.fetch(stmt)
    
    # Assuming we fetch the user's exact latest score in parallel...
    # Mock return for architecture completeness
    return {"peer_comparisons": [dict(r) for r in res]}
