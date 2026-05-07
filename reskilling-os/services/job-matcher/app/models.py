import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Boolean, Integer, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import enum

from app.db.database import Base

class RemoteType(str, enum.Enum):
    remote = "remote"
    hybrid = "hybrid"
    onsite = "onsite"

class EmploymentType(str, enum.Enum):
    full_time = "full_time"
    part_time = "part_time"
    contract = "contract"
    freelance = "freelance"

class EducationRequirement(str, enum.Enum):
    none = "none"
    any = "any"
    bachelors = "bachelors"
    masters = "masters"
    phd = "phd"

class JobStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    paused = "paused"
    closed = "closed"
    filled = "filled"

class ApplicationStatus(str, enum.Enum):
    applied = "applied"
    viewed = "viewed"
    shortlisted = "shortlisted"
    interviewing = "interviewing"
    offered = "offered"
    rejected = "rejected"
    withdrawn = "withdrawn"

class JobPosting(Base):
    __tablename__ = "job_postings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    employer_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    
    title = Column(String(200), nullable=False)
    company_name = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(200), nullable=True)
    
    remote_type = Column(String(50), default=RemoteType.hybrid.value)
    employment_type = Column(String(50), default=EmploymentType.full_time.value)
    
    salary_min = Column(Float, nullable=True)
    salary_max = Column(Float, nullable=True)
    salary_currency = Column(String(10), default="USD")
    salary_period = Column(String(20), default="yearly")
    
    # Required skills JSON structure: [{"skill_domain_id": "uuid", "skill_name": "Python", "min_proficiency_score": 60, "is_required": true}]
    required_skills = Column(JSONB, default=list)
    nice_to_have_skills = Column(JSONB, default=list)
    
    experience_years_min = Column(Integer, default=0)
    experience_years_max = Column(Integer, nullable=True)
    education_requirement = Column(String(50), default=EducationRequirement.none.value)
    
    benefits = Column(JSONB, default=list)
    culture_tags = Column(JSONB, default=list)
    
    application_deadline = Column(DateTime, nullable=True)
    start_date = Column(DateTime, nullable=True)
    
    status = Column(String(50), default=JobStatus.active.value)
    view_count = Column(Integer, default=0)
    application_count = Column(Integer, default=0)
    
    posted_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    applications = relationship("JobApplication", back_populates="job", cascade="all, delete-orphan")
    matches = relationship("JobMatch", back_populates="job", cascade="all, delete-orphan")

class JobApplication(Base):
    __tablename__ = "job_applications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_posting_id = Column(UUID(as_uuid=True), ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False)
    worker_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    
    status = Column(String(50), default=ApplicationStatus.applied.value)
    match_score = Column(Float, nullable=False) # Copied or evaluated at time of application
    
    cover_letter = Column(Text, nullable=True)
    custom_answers = Column(JSONB, default=dict) # E.g., answers to screening questions
    resume_url = Column(String(500), nullable=True)
    
    applied_at = Column(DateTime, default=datetime.utcnow)
    status_updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    employer_notes = Column(Text, nullable=True)

    job = relationship("JobPosting", back_populates="applications")

class SkillBasedProfile(Base):
    """
    Worker's public Job Seeking Profile.
    Aggregates data from other microservices into a digestible flat model for searching.
    """
    __tablename__ = "skill_based_profiles"

    worker_id = Column(UUID(as_uuid=True), primary_key=True)
    
    display_name = Column(String(200), nullable=False)
    headline = Column(String(300), nullable=True)
    summary = Column(Text, nullable=True)
    location = Column(String(200), nullable=True)
    remote_preference = Column(String(50), default=RemoteType.remote.value)
    
    # JSON structure storing the evaluated scores from skills-assessment service
    # E.g., [{"skill_name": "Python", "score": 85.0}]
    verified_skills = Column(JSONB, default=list)
    
    # E.g., [{"title": "Data Science Transition", "completed_at": "date"}]
    completed_paths = Column(JSONB, default=list)
    earned_certificates = Column(JSONB, default=list)
    
    target_roles = Column(JSONB, default=list)
    min_salary_expectation = Column(Float, default=0.0)
    
    available_from = Column(DateTime, default=datetime.utcnow)
    is_actively_looking = Column(Boolean, default=True)
    
    profile_views = Column(Integer, default=0)
    last_active = Column(DateTime, default=datetime.utcnow)

class JobMatch(Base):
    """
    Pre-computed matching record to avoid O(N*M) lookups.
    """
    __tablename__ = "job_matches"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    worker_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    job_posting_id = Column(UUID(as_uuid=True), ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False)
    
    match_score = Column(Float, nullable=False)
    
    # Breakdown tracking
    match_breakdown = Column(JSONB, default=dict)
    skill_match_score = Column(Float, default=0.0)
    experience_match_score = Column(Float, default=0.0)
    preference_match_score = Column(Float, default=0.0)
    trajectory_score = Column(Float, default=0.0)
    
    missing_skills = Column(JSONB, default=list)
    
    is_worker_notified = Column(Boolean, default=False)
    is_viewed_by_worker = Column(Boolean, default=False)
    
    computed_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("JobPosting", back_populates="matches")
