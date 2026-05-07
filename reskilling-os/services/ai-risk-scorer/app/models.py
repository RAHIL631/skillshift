import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship

from app.db.database import Base
import enum

class RiskLevel(str, enum.Enum):
    very_low = "very_low"
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"

class RiskCategory(str, enum.Enum):
    fully_at_risk = "fully_at_risk"
    partially_at_risk = "partially_at_risk"
    augmented = "augmented"
    safe = "safe"

class RoleRiskProfile(Base):
    """
    Base risk profile metrics for a given job role.
    """
    __tablename__ = "role_risk_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role_name = Column(String(100), index=True, nullable=False, unique=True)
    onet_code = Column(String(20), nullable=True) # Optional link to O*NET
    
    # 0-100 score where 100 means highly likely to be displaced by AI
    displacement_risk_score = Column(Float, nullable=False)
    
    risk_level = Column(String(50), nullable=False) # e.g., "high"
    risk_category = Column(String(50), nullable=False) # e.g., "augmented"
    
    # Constituent factors
    automation_probability = Column(Float, default=0.0) # 0-1, from Frey & Osborne style analysis
    physical_demand_score = Column(Float, default=0.0) # 0-100
    social_demand_score = Column(Float, default=0.0) # 0-100
    creativity_demand_score = Column(Float, default=0.0) # 0-100
    ai_exposure_score = Column(Float, default=0.0) # 0-100, AI tool penetration
    job_posting_trend = Column(Float, default=0.0) # percent change over 12 months, e.g., -15.5
    
    # JSON arrays for detailed breakdown
    tasks = Column(JSONB, default=list) # [{task, automation_risk, ai_tool_replacing}]
    safe_skills = Column(JSONB, default=list) # e.g., ["strategic negotiation", "empathy"]
    at_risk_skills = Column(JSONB, default=list) # e.g., ["data entry", "scheduling"]
    transition_roles = Column(JSONB, default=list) # [{role, similarity_score, avg_salary_delta}]
    data_sources = Column(JSONB, default=list)
    
    scored_at = Column(DateTime, default=datetime.utcnow)
    score_version = Column(String(20), default="1.0")

class UserRiskSnapshot(Base):
    """
    A specific user's personalized risk based on their proven skill profile.
    """
    __tablename__ = "user_risk_snapshots"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    role_name = Column(String(100), nullable=False)
    
    # The baseline role risk at the time of calculation
    risk_score_at_time = Column(Float, nullable=False)
    
    # Snapshot of the user's skill profile json that informed this calculation
    skill_profile_snapshot = Column(JSONB, nullable=False)
    
    # Adjusted risk score representing this specific individual
    personal_risk_score = Column(Float, nullable=False)
    
    months_to_significant_impact = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class IndustryRiskTrend(Base):
    """
    Aggregated macro-level data over time for a whole sector.
    """
    __tablename__ = "industry_risk_trends"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    industry = Column(String(100), index=True, nullable=False)
    month_year = Column(String(20), nullable=False) # e.g., "2023-10"
    
    avg_displacement_risk = Column(Float, nullable=False)
    new_ai_tools_count = Column(Integer, default=0)
    job_postings_delta_percent = Column(Float, default=0.0)
