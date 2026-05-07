import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Boolean, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship

from app.db.database import Base

class SkillDomain(Base):
    """
    Taxonomy of skill areas.
    """
    __tablename__ = "skill_domains"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    category = Column(String(50)) # e.g. technical, soft, domain
    description = Column(String, nullable=True)
    icon_url = Column(String, nullable=True)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("skill_domains.id"), nullable=True)

    # Relationships
    subdomains = relationship("SkillDomain", backref="parent", remote_side=[id])

class AssessmentTemplate(Base):
    """
    Reusable assessment definitions.
    """
    __tablename__ = "assessment_templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(200), nullable=False)
    role_target = Column(String(100), nullable=False) # e.g. Data Analyst
    estimated_minutes = Column(Integer, default=30)
    difficulty_level = Column(String(50), default="medium")
    question_count = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True)

    # Note: skill_domains is represented as Many-to-Many but a JSON array of domain IDs works for simplicity
    # or an association table. We'll use JSONB for simple M2M in this scale.
    skill_domains = Column(JSONB, default=list)

    questions = relationship("Question", back_populates="template")
    user_assessments = relationship("UserAssessment", back_populates="template")

class Question(Base):
    """
    Questions belonging to an assessment template.
    """
    __tablename__ = "questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    assessment_template_id = Column(UUID(as_uuid=True), ForeignKey("assessment_templates.id"), nullable=False)
    text = Column(String, nullable=False)
    question_type = Column(String(50), nullable=False) # multiple_choice, code, scenario, rating_scale
    options = Column(JSONB, nullable=True) # array for choices
    correct_answer = Column(JSONB, nullable=True)
    skill_domain_id = Column(UUID(as_uuid=True), ForeignKey("skill_domains.id"))
    difficulty = Column(Integer, default=3) # 1-5
    time_limit_seconds = Column(Integer, default=60)
    explanation = Column(String, nullable=True)

    template = relationship("AssessmentTemplate", back_populates="questions")

class UserAssessment(Base):
    """
    A user taking an assessment.
    """
    __tablename__ = "user_assessments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False) # Matches Auth service UUID
    assessment_template_id = Column(UUID(as_uuid=True), ForeignKey("assessment_templates.id"), nullable=False)
    status = Column(String(50), default="not_started") # not_started, in_progress, completed, abandoned
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    time_spent_seconds = Column(Integer, default=0)
    current_question_index = Column(Integer, default=0)
    is_adaptive = Column(Boolean, default=True)

    template = relationship("AssessmentTemplate", back_populates="user_assessments")
    answers = relationship("UserAnswer", back_populates="assessment")

class UserAnswer(Base):
    """
    A user's answer to a specific question.
    """
    __tablename__ = "user_answers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_assessment_id = Column(UUID(as_uuid=True), ForeignKey("user_assessments.id"), nullable=False)
    question_id = Column(UUID(as_uuid=True), ForeignKey("questions.id"), nullable=False)
    answer = Column(JSONB, nullable=True)
    is_correct = Column(Boolean, nullable=True)
    score = Column(Float, default=0.0) # 0.0 to 1.0
    time_spent_seconds = Column(Integer, default=0)
    answered_at = Column(DateTime, default=datetime.utcnow)

    assessment = relationship("UserAssessment", back_populates="answers")
    question = relationship("Question")

class SkillProfile(Base):
    """
    The calculated output skillset of a user.
    """
    __tablename__ = "skill_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), unique=True, nullable=False)
    
    # {skill_domain_id: {score: 0-100, confidence: low/medium/high, last_assessed: date}}
    skills = Column(JSONB, default=dict) 
    
    overall_score = Column(Float, default=0.0)
    technical_score = Column(Float, default=0.0)
    soft_skill_score = Column(Float, default=0.0)
    
    # {role_name: readiness_percent}
    role_readiness = Column(JSONB, default=dict)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
