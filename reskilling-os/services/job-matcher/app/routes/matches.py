from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
import uuid
from datetime import datetime

router = APIRouter()


class JobListing(BaseModel):
    job_id: str
    title: str
    company: str
    location: str
    remote: bool
    required_skills: List[str]
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str
    posted_at: datetime


class MatchRequest(BaseModel):
    worker_id: str
    worker_skills: List[str]
    target_roles: List[str]
    preferred_location: Optional[str] = None
    remote_only: bool = False
    min_salary: Optional[int] = None


class JobMatch(BaseModel):
    job: JobListing
    match_score: float  # 0.0 - 1.0
    matching_skills: List[str]
    missing_skills: List[str]


JOB_LISTINGS = [
    JobListing(job_id="j001", title="Data Engineer", company="TechCorp", location="San Francisco",
               remote=True, required_skills=["Python", "SQL", "Kafka", "dbt"], salary_min=110000, salary_max=150000,
               description="Build scalable data pipelines.", posted_at=datetime(2026, 3, 1)),
    JobListing(job_id="j002", title="ML Engineer", company="AI Startup", location="New York",
               remote=False, required_skills=["Python", "TensorFlow", "MLflow", "Docker"], salary_min=120000, salary_max=180000,
               description="Train and deploy ML models at scale.", posted_at=datetime(2026, 3, 5)),
    JobListing(job_id="j003", title="DevOps Engineer", company="CloudSystems", location="Remote",
               remote=True, required_skills=["Docker", "Kubernetes", "Terraform", "CI/CD"], salary_min=100000, salary_max=140000,
               description="Manage cloud infrastructure.", posted_at=datetime(2026, 3, 8)),
    JobListing(job_id="j004", title="Frontend Developer", company="DesignStudio", location="Austin",
               remote=True, required_skills=["React", "TypeScript", "CSS", "GraphQL"], salary_min=85000, salary_max=120000,
               description="Build beautiful web interfaces.", posted_at=datetime(2026, 3, 10)),
]


@router.post("/", response_model=List[JobMatch])
async def match_jobs(payload: MatchRequest):
    """Match a worker's skills against available job listings."""
    matches = []
    worker_skills_lower = {s.lower() for s in payload.worker_skills}

    for job in JOB_LISTINGS:
        if payload.remote_only and not job.remote:
            continue
        if payload.min_salary and job.salary_min and job.salary_min < payload.min_salary:
            continue

        required_lower = {s.lower() for s in job.required_skills}
        matching = list(worker_skills_lower & required_lower)
        missing = list(required_lower - worker_skills_lower)
        score = len(matching) / max(len(required_lower), 1)

        if score > 0.0:
            matches.append(JobMatch(
                job=job,
                match_score=round(score, 2),
                matching_skills=[s for s in job.required_skills if s.lower() in worker_skills_lower],
                missing_skills=[s for s in job.required_skills if s.lower() not in worker_skills_lower],
            ))

    matches.sort(key=lambda m: m.match_score, reverse=True)
    return matches


@router.get("/listings", response_model=List[JobListing])
async def list_jobs(remote: Optional[bool] = Query(None)):
    """List all available job listings."""
    if remote is not None:
        return [j for j in JOB_LISTINGS if j.remote == remote]
    return JOB_LISTINGS
