import json
from uuid import UUID
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.db.database import get_db
from app.db.redis_cache import get_cache, set_cache
from app.models import RoleRiskProfile, UserRiskSnapshot, IndustryRiskTrend
from app.services.auth_client import get_current_user
from app.services.risk_calculator import AIRiskCalculator

router = APIRouter()

async def get_cached_role(role_name: str, db: AsyncSession) -> RoleRiskProfile:
    """Helper to fetch from cache or DB."""
    cache_key = f"risk:role:{role_name.lower().replace(' ', '_')}"
    cached = await get_cache(cache_key)
    
    if cached:
        data = json.loads(cached)
        return RoleRiskProfile(**data)
        
    stmt = select(RoleRiskProfile).where(RoleRiskProfile.role_name.ilike(role_name))
    res = await db.execute(stmt)
    profile = res.scalars().first()
    
    if profile:
        # Cache for 24h
        profile_dict = {
            "id": str(profile.id),
            "role_name": profile.role_name,
            "displacement_risk_score": profile.displacement_risk_score,
            "risk_level": profile.risk_level,
            "risk_category": profile.risk_category,
            "automation_probability": profile.automation_probability,
            "physical_demand_score": profile.physical_demand_score,
            "social_demand_score": profile.social_demand_score,
            "creativity_demand_score": profile.creativity_demand_score,
            "ai_exposure_score": profile.ai_exposure_score,
            "job_posting_trend": profile.job_posting_trend,
            "tasks": profile.tasks,
            "safe_skills": profile.safe_skills,
            "at_risk_skills": profile.at_risk_skills,
            "transition_roles": profile.transition_roles
        }
        await set_cache(cache_key, json.dumps(profile_dict))
        
    return profile

@router.get("/role/{role_name}")
async def get_role_risk(role_name: str, db: AsyncSession = Depends(get_db)):
    """Get the calculated risk profile for a specific job role."""
    profile = await get_cached_role(role_name, db)
    if not profile:
        raise HTTPException(status_code=404, detail="Role not found")
        
    return {
        "role_name": profile.role_name,
        "score": profile.displacement_risk_score,
        "level": profile.risk_level,
        "category": profile.risk_category,
        "automation_probability": profile.automation_probability,
        "safe_skills": profile.safe_skills,
        "at_risk_skills": profile.at_risk_skills
    }

@router.get("/role/{role_name}/tasks")
async def get_role_tasks(role_name: str, db: AsyncSession = Depends(get_db)):
    """Get the task-level automation breakdown for a role."""
    profile = await get_cached_role(role_name, db)
    if not profile:
        raise HTTPException(status_code=404, detail="Role not found")
    return {"role_name": profile.role_name, "tasks": profile.tasks}

@router.post("/calculate")
async def calculate_custom_role(payload: Dict[str, Any]):
    """Calculate risk dynamically for a custom role definition (not saved to DB)."""
    # Requires base data inside the payload
    if "role_name" not in payload:
        raise HTTPException(status_code=400, detail="role_name required")
        
    profile = AIRiskCalculator.calculate_displacement_risk(payload)
    return {
        "role_name": profile.role_name,
        "score": profile.displacement_risk_score,
        "level": profile.risk_level,
        "automation_probability": profile.automation_probability
    }

@router.get("/user/my-score")
async def get_my_personal_risk(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get personal risk based on the latest Kafka processed assessment."""
    user_id = UUID(current_user.get("id"))
    stmt = select(UserRiskSnapshot).where(UserRiskSnapshot.user_id == user_id).order_by(desc(UserRiskSnapshot.created_at)).limit(1)
    res = await db.execute(stmt)
    snapshot = res.scalars().first()
    
    if not snapshot:
        raise HTTPException(status_code=404, detail="No personal risk score found. Take an assessment first.")
        
    return {
        "role_name": snapshot.role_name,
        "personal_risk_score": snapshot.personal_risk_score,
        "baseline_role_score": snapshot.risk_score_at_time,
        "months_to_impact": snapshot.months_to_significant_impact,
        "calculated_at": snapshot.created_at
    }

@router.get("/user/my-score/breakdown")
async def get_my_personal_risk_breakdown(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get detailed personal risk breakdown vs baseline."""
    user_id = UUID(current_user.get("id"))
    stmt = select(UserRiskSnapshot).where(UserRiskSnapshot.user_id == user_id).order_by(desc(UserRiskSnapshot.created_at)).limit(1)
    res = await db.execute(stmt)
    snapshot = res.scalars().first()
    
    if not snapshot:
        raise HTTPException(status_code=404, detail="No personal risk score found.")
        
    role_profile = await get_cached_role(snapshot.role_name, db)
    
    # Calculate delta
    delta = snapshot.personal_risk_score - snapshot.risk_score_at_time
    delta_explanation = "neutral"
    if delta < -5:
        delta_explanation = "You possess strong safe skills protecting you against baseline automation."
    elif delta > 5:
        delta_explanation = "Your skill profile overly aligns with highly automatable aspects of the role."
        
    return {
        "role_name": snapshot.role_name,
        "personal_risk_score": snapshot.personal_risk_score,
        "baseline": {
             "score": snapshot.risk_score_at_time,
             "level": role_profile.risk_level if role_profile else "unknown"
        },
        "adjustment": {
             "delta_points": round(delta, 2),
             "explanation": delta_explanation
        },
        "skill_snapshot": snapshot.skill_profile_snapshot
    }

@router.get("/compare")
async def compare_roles(
    role1: str = Query(...), 
    role2: str = Query(...), 
    db: AsyncSession = Depends(get_db)
):
    """Compare the displacement risk of two distinct roles side by side."""
    p1 = await get_cached_role(role1, db)
    p2 = await get_cached_role(role2, db)
    
    if not p1 or not p2:
         raise HTTPException(status_code=404, detail="One or both roles not found")
         
    return {
        "comparison": {
            p1.role_name: {"score": p1.displacement_risk_score, "level": p1.risk_level},
            p2.role_name: {"score": p2.displacement_risk_score, "level": p2.risk_level}
        },
        "score_diff": round(abs(p1.displacement_risk_score - p2.displacement_risk_score), 2),
        "higher_risk_role": p1.role_name if p1.displacement_risk_score > p2.displacement_risk_score else p2.role_name
    }

@router.get("/industry/{industry}")
async def get_industry_trend(industry: str, db: AsyncSession = Depends(get_db)):
    """Industry level aggregated macro risk data."""
    stmt = select(IndustryRiskTrend).where(IndustryRiskTrend.industry.ilike(industry)).order_by(desc(IndustryRiskTrend.month_year)).limit(12)
    res = await db.execute(stmt)
    trends = res.scalars().all()
    
    if not trends:
        return {"message": "No data for this industry", "trends": []}
        
    return {
        "industry": industry,
        "latest_avg_risk": trends[0].avg_displacement_risk,
        "history": [
            {
                "month_year": t.month_year,
                "avg_risk": t.avg_displacement_risk,
                "new_ai_tools": t.new_ai_tools_count,
                "job_postings_delta": t.job_postings_delta_percent
            } for t in trends
        ]
    }

@router.get("/trending")
async def get_top_at_risk_roles(limit: int = 10, db: AsyncSession = Depends(get_db)):
    """Get the highest risk roles currently tracked."""
    stmt = select(RoleRiskProfile).order_by(desc(RoleRiskProfile.displacement_risk_score)).limit(limit)
    res = await db.execute(stmt)
    profiles = res.scalars().all()
    
    return [
        {"role_name": p.role_name, "score": p.displacement_risk_score, "level": p.risk_level} 
        for p in profiles
    ]

@router.get("/safe-roles")
async def get_safest_roles(limit: int = 10, db: AsyncSession = Depends(get_db)):
    """Get the lowest risk roles currently tracked."""
    stmt = select(RoleRiskProfile).order_by(RoleRiskProfile.displacement_risk_score).limit(limit)
    res = await db.execute(stmt)
    profiles = res.scalars().all()
    
    return [
        {"role_name": p.role_name, "score": p.displacement_risk_score, "level": p.risk_level} 
        for p in profiles
    ]

@router.get("/transition/{from_role}/{to_role}")
async def eval_role_transition(from_role: str, to_role: str, db: AsyncSession = Depends(get_db)):
    """Evaluates the risk-benefit of transitioning between two roles."""
    p_from = await get_cached_role(from_role, db)
    p_to = await get_cached_role(to_role, db)
    
    if not p_from or not p_to:
         raise HTTPException(status_code=404, detail="One or both roles not found")
         
    risk_delta = p_from.displacement_risk_score - p_to.displacement_risk_score
    recommendation = "neutral"
    
    if risk_delta > 20:
        recommendation = "highly_recommended"
    elif risk_delta > 10:
        recommendation = "recommended"
    elif risk_delta < -10:
        recommendation = "not_recommended_due_to_increased_risk"
        
    # Check if target role maps in the 'from' transition json
    similarity = None
    for tr in p_from.transition_roles:
         if tr.get("role", "").lower() == to_role.lower():
             similarity = tr.get("similarity_score")
             break
             
    return {
        "from_role": p_from.role_name,
        "to_role": p_to.role_name,
        "risk_reduction_points": round(risk_delta, 2),
        "recommendation": recommendation,
        "skill_overlap_similarity": similarity if similarity else "unknown",
        "safeguard_skills_to_acquire": p_to.safe_skills
    }
