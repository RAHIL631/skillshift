from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from datetime import datetime

router = APIRouter()


class PlatformSummary(BaseModel):
    total_workers: int
    total_assessments: int
    total_certs_issued: int
    total_paths_generated: int
    avg_skill_gap_score: float
    top_skill_gaps: List[str]
    generated_at: datetime


class EmployerReport(BaseModel):
    employer_id: str
    total_posted_jobs: int
    total_matches: int
    hired_from_platform: int
    avg_match_score: float
    generated_at: datetime


@router.get("/platform-summary", response_model=PlatformSummary)
async def get_platform_summary():
    """Return a high-level summary of platform activity."""
    return PlatformSummary(
        total_workers=1250,
        total_assessments=4860,
        total_certs_issued=980,
        total_paths_generated=2200,
        avg_skill_gap_score=0.62,
        top_skill_gaps=["Machine Learning", "Kubernetes", "Data Engineering", "TypeScript", "Cloud Architecture"],
        generated_at=datetime.utcnow(),
    )


@router.get("/employer/{employer_id}", response_model=EmployerReport)
async def get_employer_report(employer_id: str):
    """Return analytics report for an employer."""
    return EmployerReport(
        employer_id=employer_id,
        total_posted_jobs=15,
        total_matches=87,
        hired_from_platform=12,
        avg_match_score=0.74,
        generated_at=datetime.utcnow(),
    )
