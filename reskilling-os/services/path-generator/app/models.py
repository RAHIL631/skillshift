import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Float, Boolean, Integer, DateTime, ForeignKey, Enum, Text
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import enum

from app.db.database import Base

class DifficultyProgression(str, enum.Enum):
    gradual = "gradual"
    moderate = "moderate"
    intensive = "intensive"

class PathStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    paused = "paused"
    completed = "completed"
    abandoned = "abandoned"

class StepType(str, enum.Enum):
    course = "course"
    project = "project"
    reading = "reading"
    practice = "practice"
    assessment = "assessment"
    mentorship = "mentorship"
    
class UserStepStatus(str, enum.Enum):
    not_started = "not_started"
    in_progress = "in_progress"
    completed = "completed"
    skipped = "skipped"

class LearningStyle(str, enum.Enum):
    video = "video"
    text = "text"
    hands_on = "hands_on"
    mixed = "mixed"

class LearningPath(Base):
    __tablename__ = "learning_paths"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    title = Column(String(200), nullable=False)
    from_role = Column(String(100), nullable=False)
    to_role = Column(String(100), nullable=False)
    risk_context_score = Column(Float, nullable=False) # e.g. 85.5
    
    total_duration_weeks = Column(Integer, default=0)
    hours_per_week_required = Column(Integer, default=10)
    estimated_cost_usd = Column(Float, default=0.0)
    
    difficulty_progression = Column(String(50), default=DifficultyProgression.moderate.value) # Enum representation
    status = Column(String(50), default=PathStatus.active.value)
    completion_percent = Column(Float, default=0.0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    last_accessed_at = Column(DateTime, default=datetime.utcnow)
    
    # Track LLM generation metadata
    generation_metadata = Column(JSONB, default=dict)

    phases = relationship("PathPhase", back_populates="path", cascade="all, delete-orphan", order_by="PathPhase.phase_number")

class PathPhase(Base):
    __tablename__ = "path_phases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    learning_path_id = Column(UUID(as_uuid=True), ForeignKey("learning_paths.id", ondelete="CASCADE"), nullable=False)
    phase_number = Column(Integer, nullable=False) # 1-based index
    
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    duration_weeks = Column(Integer, default=4)
    objective = Column(Text, nullable=False)
    
    prerequisite_phase_id = Column(UUID(as_uuid=True), ForeignKey("path_phases.id"), nullable=True)

    path = relationship("LearningPath", back_populates="phases")
    steps = relationship("PathStep", back_populates="phase", cascade="all, delete-orphan", order_by="PathStep.step_number")

class PathStep(Base):
    __tablename__ = "path_steps"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phase_id = Column(UUID(as_uuid=True), ForeignKey("path_phases.id", ondelete="CASCADE"), nullable=False)
    step_number = Column(Integer, nullable=False)
    
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    step_type = Column(String(50), nullable=False) # enum representation
    
    # Enrichment fields mapped to real-world resources
    resource_url = Column(String(500), nullable=True)
    resource_title = Column(String(255), nullable=True)
    resource_provider = Column(String(100), nullable=True) # e.g. Coursera
    
    estimated_hours = Column(Float, default=0.0)
    cost_usd = Column(Float, default=0.0)
    is_required = Column(Boolean, default=True)
    
    # Link back to Skill Taxonomy
    skill_domains_covered = Column(JSONB, default=list) # Array of domain UUID strings
    
    completion_evidence = Column(String(200), nullable=True)
    
    user_status = Column(String(50), default=UserStepStatus.not_started.value)
    completed_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)

    phase = relationship("PathPhase", back_populates="steps")

class PathPreferences(Base):
    __tablename__ = "path_preferences"

    user_id = Column(UUID(as_uuid=True), primary_key=True) # Unique per user
    hours_per_week_available = Column(Integer, default=10)
    budget_usd_total = Column(Float, default=500.0)
    
    preferred_learning_style = Column(String(50), default=LearningStyle.mixed.value)
    preferred_languages = Column(JSONB, default=lambda: ["English"])
    
    target_completion_months = Column(Integer, default=6)
    free_resources_only = Column(Boolean, default=False)
    
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
