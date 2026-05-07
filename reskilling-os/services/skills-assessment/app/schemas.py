from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class AssessmentStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class QuestionType(str, Enum):
    MULTIPLE_CHOICE = "multiple_choice"
    OPEN_ENDED = "open_ended"
    PRACTICAL = "practical"


# -- Skill Schemas --

class SkillBase(BaseModel):
    name: str
    category: str
    description: Optional[str] = None
    market_demand_score: float = Field(default=0.5, ge=0.0, le=1.0)


class SkillCreate(SkillBase):
    pass


class SkillResponse(SkillBase):
    id: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# -- Worker Schemas --

class WorkerBase(BaseModel):
    external_id: str
    name: str
    email: EmailStr
    current_role: Optional[str] = None
    industry: Optional[str] = None


class WorkerCreate(WorkerBase):
    pass


class WorkerSkillResponse(BaseModel):
    skill_id: str
    skill_name: str
    proficiency_level: float
    verified: bool
    last_assessed_at: Optional[datetime]

    class Config:
        from_attributes = True


class WorkerResponse(WorkerBase):
    id: str
    created_at: datetime
    updated_at: datetime
    skills: List[WorkerSkillResponse] = []

    class Config:
        from_attributes = True


# -- Assessment Schemas --

class AssessmentQuestionBase(BaseModel):
    question_text: str
    question_type: QuestionType = QuestionType.MULTIPLE_CHOICE
    options: List[str] = []
    difficulty: int = Field(default=1, ge=1, le=5)
    points: int = Field(default=10, ge=1)


class AssessmentQuestionCreate(AssessmentQuestionBase):
    skill_id: str
    correct_answer: Optional[str] = None


class AssessmentQuestionResponse(AssessmentQuestionBase):
    id: str
    skill_id: str

    class Config:
        from_attributes = True


class AssessmentCreate(BaseModel):
    worker_id: str
    skill_id: Optional[str] = None
    title: str
    description: Optional[str] = None


class AssessmentSubmit(BaseModel):
    assessment_id: str
    answers: List[dict]  # [{question_id: str, answer: str}]


class AssessmentResponse(BaseModel):
    id: str
    worker_id: str
    skill_id: Optional[str]
    title: str
    description: Optional[str]
    status: AssessmentStatus
    score: Optional[float]
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class SkillGapsResponse(BaseModel):
    worker_id: str
    target_role: str
    missing_skills: List[str]
    partial_skills: List[str]
    readiness_score: float
