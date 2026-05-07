import os
import json
from uuid import UUID
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, desc

from app.db.database import get_db
from app.db.elasticsearch_client import search_jobs_es, index_worker_profile
from app.models import JobPosting, JobApplication, SkillBasedProfile, JobMatch, ApplicationStatus
from app.services.auth_client import get_current_user
from app.services.matcher import SkillsBasedMatcher

router = APIRouter()

# -----------------
# WORKER: JOB DISCOVERY
# -----------------

@router.get("/search")
async def search_jobs(
    q: Optional[str] = Query(None, description="Full text search keyword"),
    skills: Optional[List[str]] = Query(None, description="Filter by exact required skill mapping"),
):
    """Hits Elasticsearch to perform full-text mapping + skill nested searching."""
    results = await search_jobs_es(query=q, skill_filters=skills)
    return results

@router.get("/my-matches")
async def get_my_matches(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get pre-computed, highly relevant matches for the worker."""
    user_id = UUID(current_user.get("id"))
    
    # Optional: trigger live recalc if staleness threshold met, but mostly read from DB
    stmt = (
        select(JobMatch, JobPosting)
        .join(JobPosting, JobMatch.job_posting_id == JobPosting.id)
        .where(JobMatch.worker_id == user_id, JobPosting.status == "active")
        .order_by(desc(JobMatch.match_score))
        .limit(20)
    )
    res = await db.execute(stmt)
    records = res.all()
    
    output = []
    for match, job in records:
        if not match.is_viewed_by_worker:
             match.is_viewed_by_worker = True
        output.append({
             "match_id": str(match.id),
             "score": match.match_score,
             "breakdown": match.match_breakdown,
             "missing_skills": match.missing_skills,
             "job": {
                 "id": str(job.id),
                 "title": job.title,
                 "company": job.company_name,
                 "location": job.location,
                 "remote_type": job.remote_type,
                 "salary_min": job.salary_min,
                 "salary_max": job.salary_max
             }
        })
    await db.commit()
    return output

@router.get("/{id}")
async def get_job_detail(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """View job details. Increment view count."""
    user_id = UUID(current_user.get("id"))
    
    stmt = select(JobPosting).where(JobPosting.id == id)
    res = await db.execute(stmt)
    job = res.scalars().first()
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    # Increment view count
    job.view_count += 1
    
    # Try fetch dynamic match context if the worker is viewing
    match_stmt = select(JobMatch).where(JobMatch.worker_id == user_id, JobMatch.job_posting_id == id)
    match_res = await db.execute(match_stmt)
    match = match_res.scalars().first()
    
    await db.commit()
    
    return {
         "job": job,
         "personal_match": {
              "score": match.match_score, 
              "missing_skills": match.missing_skills
         } if match else None
    }

# -----------------
# WORKER: APPLICATIONS
# -----------------

@router.post("/{id}/apply")
async def apply_to_job(
    id: UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Apply to a job, storing exact match score at time of submittal."""
    user_id = UUID(current_user.get("id"))
    
    # Check if already applied
    app_stmt = select(JobApplication).where(JobApplication.job_posting_id == id, JobApplication.worker_id == user_id)
    if (await db.execute(app_stmt)).scalars().first():
        raise HTTPException(status_code=400, detail="Already applied to this job")
        
    # Get current match score
    match_stmt = select(JobMatch).where(JobMatch.worker_id == user_id, JobMatch.job_posting_id == id)
    match = (await db.execute(match_stmt)).scalars().first()
    score = match.match_score if match else 0.0

    application = JobApplication(
         job_posting_id=id,
         worker_id=user_id,
         match_score=score,
         cover_letter=payload.get("cover_letter"),
         custom_answers=payload.get("custom_answers", {}),
         resume_url=payload.get("resume_url")
    )
    db.add(application)
    
    # Increment job app count
    upd = update(JobPosting).where(JobPosting.id == id).values(application_count=JobPosting.application_count + 1)
    await db.execute(upd)
    
    await db.commit()
    return {"message": "Application submitted successfully", "application_id": str(application.id)}

@router.get("/applications/my")
async def get_my_applications(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_id = UUID(current_user.get("id"))
    stmt = (
        select(JobApplication, JobPosting)
        .join(JobPosting, JobApplication.job_posting_id == JobPosting.id)
        .where(JobApplication.worker_id == user_id)
        .order_by(desc(JobApplication.applied_at))
    )
    res = await db.execute(stmt)
    
    results = []
    for app, job in res.all():
         results.append({
             "application_id": str(app.id),
             "job_title": job.title,
             "company": job.company_name,
             "status": app.status,
             "applied_at": app.applied_at,
             "status_updated_at": app.status_updated_at
         })
    return results

@router.put("/applications/{app_id}/withdraw")
async def withdraw_application(
    app_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_id = UUID(current_user.get("id"))
    stmt = select(JobApplication).where(JobApplication.id == app_id, JobApplication.worker_id == user_id)
    app = (await db.execute(stmt)).scalars().first()
    
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
        
    app.status = ApplicationStatus.withdrawn.value
    await db.commit()
    return {"message": "Application withdrawn"}

# -----------------
# WORKER: PUBLIC PROFILE
# -----------------

@router.get("/profile/me")
async def get_my_worker_profile(
    db: AsyncSession = Depends(get_db), 
    current_user: dict = Depends(get_current_user)
):
    user_id = UUID(current_user.get("id"))
    stmt = select(SkillBasedProfile).where(SkillBasedProfile.worker_id == user_id)
    profile = (await db.execute(stmt)).scalars().first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not yet created")
    return profile

@router.put("/profile/me")
async def update_worker_profile(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_id = UUID(current_user.get("id"))
    stmt = select(SkillBasedProfile).where(SkillBasedProfile.worker_id == user_id)
    profile = (await db.execute(stmt)).scalars().first()
    
    if not profile:
        profile = SkillBasedProfile(worker_id=user_id, display_name=payload.get("display_name", "Anonymous"))
        db.add(profile)
        
    for key, val in payload.items():
        if hasattr(profile, key) and key != "worker_id":
             setattr(profile, key, val)
             
    await db.commit()
    # Sync public profile changes to Elasticsearch so employers can search it
    await index_worker_profile({
         "worker_id": str(profile.worker_id),
         "display_name": profile.display_name,
         "headline": profile.headline,
         "target_roles": profile.target_roles,
         "is_actively_looking": profile.is_actively_looking,
         "verified_skills": profile.verified_skills
    })
    
    # Recalculate matches asynchronously if active
    if payload.get("is_actively_looking", True):
        # We process this inline for simplicity, ideally defer to background task
        await SkillsBasedMatcher.find_matches_for_worker(worker_id=user_id, db=db, min_score=60)
         
    return {"message": "Profile updated", "profile": profile}
