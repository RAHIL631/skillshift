import os
import json
from uuid import UUID
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, desc

from app.db.database import get_db
from app.db.elasticsearch_client import index_job_posting, es_client, WORKER_INDEX
from app.models import JobPosting, JobApplication, JobMatch, JobStatus, SkillBasedProfile
from app.services.auth_client import get_current_user
from app.services.matcher import SkillsBasedMatcher

router = APIRouter()

@router.post("")
async def create_job_posting(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Employer creates a new job posting."""
    employer_id = UUID(current_user.get("id"))
    
    job = JobPosting(
        employer_id=employer_id,
        title=payload.get("title", "Untitled Job"),
        company_name=payload.get("company_name", "Unknown Company"),
        description=payload.get("description", ""),
        location=payload.get("location"),
        remote_type=payload.get("remote_type", "hybrid"),
        employment_type=payload.get("employment_type", "full_time"),
        salary_min=payload.get("salary_min"),
        salary_max=payload.get("salary_max"),
        salary_currency=payload.get("salary_currency", "USD"),
        required_skills=payload.get("required_skills", []),
        nice_to_have_skills=payload.get("nice_to_have_skills", []),
        experience_years_min=payload.get("experience_years_min", 0),
        education_requirement=payload.get("education_requirement", "none"),
        benefits=payload.get("benefits", []),
        culture_tags=payload.get("culture_tags", []),
        status=JobStatus.active.value
    )
    
    db.add(job)
    await db.commit()
    await db.refresh(job)
    
    # Sync to ES
    await index_job_posting({
        "id": str(job.id),
        "employer_id": str(job.employer_id),
        "title": job.title,
        "company_name": job.company_name,
        "description": job.description,
        "location": job.location,
        "remote_type": job.remote_type,
        "salary_min": job.salary_min,
        "salary_max": job.salary_max,
        "status": job.status,
        "required_skills": job.required_skills
    })
    
    return {"message": "Job posted successfully", "job_id": str(job.id)}

@router.get("/my-postings")
async def get_my_postings(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Employer views their own job postings and stats."""
    employer_id = UUID(current_user.get("id"))
    
    stmt = select(JobPosting).where(JobPosting.employer_id == employer_id).order_by(desc(JobPosting.posted_at))
    res = await db.execute(stmt)
    jobs = res.scalars().all()
    
    return [
        {
             "id": str(j.id),
             "title": j.title,
             "status": j.status,
             "view_count": j.view_count,
             "application_count": j.application_count,
             "posted_at": j.posted_at
        } for j in jobs
    ]

@router.put("/{id}")
async def update_job_posting(
    id: UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    employer_id = UUID(current_user.get("id"))
    stmt = select(JobPosting).where(JobPosting.id == id, JobPosting.employer_id == employer_id)
    job = (await db.execute(stmt)).scalars().first()
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")
        
    for key, val in payload.items():
        if hasattr(job, key) and key not in ["id", "employer_id", "posted_at", "view_count", "application_count"]:
             setattr(job, key, val)
             
    await db.commit()
    await db.refresh(job)
    
    # Resync to ES
    await index_job_posting({
        "id": str(job.id),
        "employer_id": str(job.employer_id),
        "title": job.title,
        "company_name": job.company_name,
        "description": job.description,
        "location": job.location,
        "remote_type": job.remote_type,
        "salary_min": job.salary_min,
        "salary_max": job.salary_max,
        "status": job.status,
        "required_skills": job.required_skills
    })
    
    return {"message": "Job updated", "job_id": str(job.id)}

@router.get("/{id}/candidates")
async def get_job_candidates(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Employer views top skill-matched candidates for their job."""
    employer_id = UUID(current_user.get("id"))
    
    # Verify ownership
    job_stmt = select(JobPosting).where(JobPosting.id == id, JobPosting.employer_id == employer_id)
    if not (await db.execute(job_stmt)).scalars().first():
         raise HTTPException(status_code=403, detail="Not authorized to view candidates for this job")
         
    # Query precomputed matches (top 50)
    matches = await SkillsBasedMatcher.find_candidates_for_job(job_id=str(id), db=db, limit=50)
    
    # We need to fetch basic public details for these workers securely
    results = []
    for match in matches:
         # In a real system, you'd bulk fetch or join.
         w_stmt = select(SkillBasedProfile).where(SkillBasedProfile.worker_id == match.worker_id)
         w_res = await db.execute(w_stmt)
         w = w_res.scalars().first()
         
         if w and w.is_actively_looking:
             results.append({
                 "worker_id": str(match.worker_id),
                 "match_score": match.match_score,
                 "score_breakdown": match.match_breakdown,
                 "strengths": match.missing_skills, # Assuming model logic holds this context or we'd regen it
                 "headline": w.headline,
                 "display_name": w.display_name # often anonymized until contact
             })
             
    return results

@router.get("/{id}/candidates/{worker_id}")
async def get_candidate_detail(
    id: UUID, 
    worker_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Employer views a specific candidate's deep profile and match breakdown."""
    employer_id = UUID(current_user.get("id"))
    
    # Verify ownership
    job_stmt = select(JobPosting).where(JobPosting.id == id, JobPosting.employer_id == employer_id)
    job = (await db.execute(job_stmt)).scalars().first()
    if not job:
         raise HTTPException(status_code=403, detail="Access denied")
         
    # Fetch worker profile
    w_stmt = select(SkillBasedProfile).where(SkillBasedProfile.worker_id == worker_id)
    worker = (await db.execute(w_stmt)).scalars().first()
    if not worker:
         raise HTTPException(status_code=404, detail="Candidate not found")
         
    # Always returning fresh calculated score to account for recent changes
    calc_result = SkillsBasedMatcher.calculate_match_score(worker, job)
    
    return {
        "candidate": worker,
        "match_analysis": calc_result
    }

@router.put("/applications/{app_id}/status")
async def update_application_status(
    app_id: UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    employer_id = UUID(current_user.get("id"))
    new_status = payload.get("status")
    
    if not new_status:
         raise HTTPException(status_code=400, detail="Missing parameter: status")
         
    stmt = (
        select(JobApplication)
        .join(JobPosting, JobApplication.job_posting_id == JobPosting.id)
        .where(JobApplication.id == app_id, JobPosting.employer_id == employer_id)
    )
    app = (await db.execute(stmt)).scalars().first()
    
    if not app:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
        
    app.status = new_status
    if "employer_notes" in payload:
         app.employer_notes = payload["employer_notes"]
         
    await db.commit()
    return {"message": "Application status updated", "new_status": new_status}

@router.post("/talent/search")
async def talent_search(payload: Dict[str, Any]):
    """Employer directly searches Worker ES index for required skills without a job posting."""
    skills_required = payload.get("required_skills", [])
    
    if not skills_required:
         return []
         
    must_clauses = []
    for skill in skills_required:
         must_clauses.append({
             "nested": {
                 "path": "verified_skills",
                 "query": {
                     "bool": {
                         "must": [
                             {"match": {"verified_skills.skill_name": skill}}
                         ]
                     }
                 }
             }
         })
         
    must_clauses.append({"match": {"is_actively_looking": True}})
    
    query = {"bool": {"must": must_clauses}}
    
    try:
        resp = await es_client.search(index=WORKER_INDEX, query=query, size=20)
        return [hit["_source"] for hit in resp["hits"]["hits"]]
    except Exception as e:
        print(f"Talent ES search failed: {e}")
        return []
