from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID, uuid4
from typing import Optional, Dict, Any, List

class BaseEvent(BaseModel):
    event_id: UUID = Field(default_factory=uuid4)
    event_type: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    version: str = "1.0"
    source_service: str

# 1. Skill Assessment Completed
class SkillAssessmentPayload(BaseModel):
    user_id: UUID
    assessment_id: UUID
    assessment_title: str
    overall_score: float
    skill_scores: Dict[str, float]
    skill_profile_snapshot: Dict[str, Any]
    time_spent_seconds: int

class SkillAssessmentCompletedEvent(BaseEvent):
    event_type: str = "skill.assessment.completed"
    source_service: str = "skills-assessment"
    payload: SkillAssessmentPayload

# 2. Risk Score Calculated
class RiskScorePayload(BaseModel):
    user_id: UUID
    role_name: str
    risk_score: float
    risk_level: str
    critical_skills_missing: List[str]
    computed_at: datetime

class RiskScoreCalculatedEvent(BaseEvent):
    event_type: str = "risk.score.calculated"
    source_service: str = "ai-risk-scorer"
    payload: RiskScorePayload

# 3. Path Generated
class PathGeneratedPayload(BaseModel):
    user_id: UUID
    path_id: UUID
    title: str
    from_role: str
    to_role: str
    estimated_weeks: int
    total_steps: int

class PathGeneratedEvent(BaseEvent):
    event_type: str = "path.generated"
    source_service: str = "path-generator"
    payload: PathGeneratedPayload

# 4. Path Step Completed
class PathStepPayload(BaseModel):
    user_id: UUID
    path_id: UUID
    step_id: int
    step_title: str
    step_type: str
    completed_at: datetime

class PathStepCompletedEvent(BaseEvent):
    event_type: str = "path.step.completed"
    source_service: str = "path-generator"
    payload: PathStepPayload

# 5. Certificate Issued
class CertificateIssuedPayload(BaseModel):
    user_id: UUID
    certificate_id: UUID
    certificate_number: str
    template_name: str
    issued_at: datetime
    skills_covered: List[str]

class CertificateIssuedEvent(BaseEvent):
    event_type: str = "certificate.issued"
    source_service: str = "cert-engine"
    payload: CertificateIssuedPayload

# 6. Job Match Found
class JobMatchPayload(BaseModel):
    worker_id: UUID
    job_id: UUID
    match_score: float
    employer_name: str
    job_title: str

class JobMatchFoundEvent(BaseEvent):
    event_type: str = "job.match.found"
    source_service: str = "job-matcher"
    payload: JobMatchPayload

# 7. Application Status Changed
class ApplicationStatusPayload(BaseModel):
    application_id: UUID
    job_id: UUID
    worker_id: UUID
    old_status: str
    new_status: str
    updated_at: datetime

class ApplicationStatusChangedEvent(BaseEvent):
    event_type: str = "application.status.changed"
    source_service: str = "job-matcher"
    payload: ApplicationStatusPayload
