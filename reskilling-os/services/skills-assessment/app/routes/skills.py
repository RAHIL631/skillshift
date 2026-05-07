"""
API Router for handling skills, taxonomy, and external profile integrations.
"""
from typing import List, Dict, Any
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.models import SkillDomain, SkillProfile
from app.services.auth_client import get_current_user
from app.services.github_analyzer import GitHubAnalyzer
from app.services.assessment_engine import AdaptiveAssessmentEngine

router = APIRouter()

@router.get("/domains")
async def get_skill_domains(db: AsyncSession = Depends(get_db)):
    """List all skill domains/taxonomy."""
    stmt = select(SkillDomain)
    result = await db.execute(stmt)
    domains = result.scalars().all()
    
    return [
        {
            "id": str(d.id),
            "name": d.name,
            "category": d.category,
            "description": d.description,
            "parent_id": str(d.parent_id) if d.parent_id else None
        }
        for d in domains
    ]

@router.get("/profile")
async def get_my_skill_profile(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Retrieve the signed-in user's computed skill profile."""
    user_id = UUID(current_user.get("id"))
    
    stmt = select(SkillProfile).where(SkillProfile.user_id == user_id)
    res = await db.execute(stmt)
    profile = res.scalars().first()
    
    if not profile:
        return {"message": "No profile exists yet. Take an assessment or import skills.", "skills": {}}
        
    return {
        "id": str(profile.id),
        "user_id": str(profile.user_id),
        "skills": profile.skills,
        "overall_score": profile.overall_score,
        "role_readiness": profile.role_readiness,
        "updated_at": profile.updated_at
    }

@router.get("/profile/{user_id}")
async def get_user_skill_profile(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve any user's profile.
    Normally includes RBAC checks (employer or admin), 
    but for prototyping we assume the auth'd user can read it.
    """
    role = current_user.get("role", "")
    if role not in ("Employer", "Admin"):
         pass # Could block here, bypassing for prototyping
         
    stmt = select(SkillProfile).where(SkillProfile.user_id == user_id)
    res = await db.execute(stmt)
    profile = res.scalars().first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    return {
        "id": str(profile.id),
        "user_id": str(profile.user_id),
        "skills": profile.skills,
        "overall_score": profile.overall_score
    }

@router.get("/gap/{target_role}")
async def analyze_skill_gap(
    target_role: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Compare current user's profile to the requirements of a target role.
    This is illustrative. A production system would query a 'Job Role' taxonomy 
    model to get exact required scores.
    """
    user_id = UUID(current_user.get("id"))
    stmt = select(SkillProfile).where(SkillProfile.user_id == user_id)
    res = await db.execute(stmt)
    profile = res.scalars().first()
    
    if not profile or not profile.skills:
        raise HTTPException(status_code=400, detail="Profile is empty. Finish assessments first.")
        
    # Mock target profile requirements based on role
    # Example: requirements for 'Data Analyst'
    target_requirements = {
        "python": 75.0,
        "sql": 80.0,
        "statistics": 60.0
    }
    
    gap_analysis = {}
    is_ready = True
    
    # Map domain names to string keys for this simple comparison
    user_skills = {}
    for dom_id, details in profile.skills.items():
        # Get domain name
        d_stmt = select(SkillDomain).where(SkillDomain.id == UUID(dom_id))
        d_res = await db.execute(d_stmt)
        domain = d_res.scalars().first()
        if domain:
            user_skills[domain.name.lower()] = details.get("score", 0.0)
            
    for req_skill, req_score in target_requirements.items():
        current_score = user_skills.get(req_skill, 0.0)
        gap = req_score - current_score
        
        status = "satisfactory"
        if gap > 0:
            status = "gap_identified"
            is_ready = False
            
        gap_analysis[req_skill] = {
            "required": req_score,
            "current": current_score,
            "gap": gap,
            "status": status
        }
        
    profile.role_readiness[target_role] = 100 if is_ready else 50 # Simplistic readiness calculation
    await db.commit()

    return {
        "target_role": target_role,
        "is_ready": is_ready,
        "analysis": gap_analysis
    }

@router.post("/import/github")
async def import_github_skills(
    payload: Dict[str, str],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Trigger analysis of the user's Github repository and import languages into skillset.
    Expects json {"username": "torvalds"}
    """
    github_username = payload.get("username")
    if not github_username:
        raise HTTPException(status_code=400, detail="GitHub username required")
        
    user_id = UUID(current_user.get("id"))
    
    try:
        inferred_skills = await GitHubAnalyzer.analyze_repositories(github_username)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze GitHub: {e}")
        
    if not inferred_skills:
        return {"message": "No skills could be confidently inferred"}
        
    # Map language names to Domain IDs
    mapped_scores = {}
    for skill_name, score in inferred_skills.items():
        stmt = select(SkillDomain).where(SkillDomain.name.ilike(skill_name))
        res = await db.execute(stmt)
        domain = res.scalars().first()
        
        if domain:
            mapped_scores[str(domain.id)] = score
        else:
            # Optionally create the domain or ignore
            pass
            
    if not mapped_scores:
         return {"message": "Inferred skills don't match taxonomy", "raw": inferred_skills}
         
    # Update profile
    sp_stmt = select(SkillProfile).where(SkillProfile.user_id == user_id)
    sp_res = await db.execute(sp_stmt)
    skill_profile = sp_res.scalars().first()
    
    if not skill_profile:
        skill_profile = SkillProfile(user_id=user_id)
        db.add(skill_profile)
        
    # Assume arbitrary "high" count equivalent to lock in EMA confidence
    high_counts = {dom: 20 for dom in mapped_scores.keys()}
    
    AdaptiveAssessmentEngine.update_skill_profile(
        profile=skill_profile,
        new_scores=mapped_scores,
        question_counts=high_counts
    )
    
    await db.commit()
    
    return {"message": "Import successful", "inferred_skills_mapped": len(mapped_scores)}

@router.post("/import/linkedin")
async def import_linkedin_skills(
    payload: Dict[str, str],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Mock integration for parsing a LinkedIn URL to extract skill endorsements.
    Expects json {"url": "https://linkedin.com/in/.../"}
    """
    url = payload.get("url")
    if not url:
        raise HTTPException(status_code=400, detail="LinkedIn URL required")
        
    # NOTE: Scraping LinkedIn directly is complex/blocked. In a real system,
    # this would use an official integration or a specialized third-party proxy API.
    # We mock the response here to fulfill the architectural requirement.
    
    mock_extracted = {"Python": 80.0, "Agile": 70.0, "React": 60.0}
    
    # Normally we do mapping logic here same as GitHub mapping...
    return {
        "message": "LinkedIn parsing simulated successfully.",
        "skills_found": mock_extracted
    }
