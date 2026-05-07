"""
API Router for handling assessment lifecycle and answering logic.
"""
from typing import List, Dict, Any
from datetime import datetime
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models import (
    AssessmentTemplate, 
    Question, 
    UserAssessment, 
    UserAnswer,
    SkillProfile
)
from app.services.auth_client import get_current_user
from app.services.assessment_engine import AdaptiveAssessmentEngine
from app.services.kafka_producer import publish_assessment_completed

router = APIRouter()

@router.get("", response_model=List[Dict[str, Any]])
async def list_assessments(
    role: str = None, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """List available distinct assessment templates."""
    stmt = select(AssessmentTemplate).where(AssessmentTemplate.is_active == True)
    if role:
        stmt = stmt.where(AssessmentTemplate.role_target.ilike(f"%{role}%"))
    
    result = await db.execute(stmt)
    templates = result.scalars().all()
    
    return [
        {
            "id": str(t.id),
            "title": t.title,
            "role_target": t.role_target,
            "estimated_minutes": t.estimated_minutes,
            "difficulty_level": t.difficulty_level,
            "question_count": t.question_count,
            "skill_domains": t.skill_domains
        } 
        for t in templates
    ]

@router.get("/my/history")
async def get_assessment_history(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Retrieve history of assessments taken by the current user."""
    user_id_str = current_user.get("id")
    if not user_id_str:
        raise HTTPException(status_code=401, detail="Invalid user token")
        
    stmt = (
        select(UserAssessment)
        .options(selectinload(UserAssessment.template))
        .where(UserAssessment.user_id == UUID(user_id_str))
        .order_by(UserAssessment.started_at.desc())
    )
    result = await db.execute(stmt)
    history = result.scalars().all()
    
    return [
        {
            "id": str(a.id),
            "assessment_template": a.template.title if a.template else "Unknown",
            "status": a.status,
            "started_at": a.started_at,
            "completed_at": a.completed_at,
            "time_spent_seconds": a.time_spent_seconds
        }
        for a in history
    ]

@router.get("/my/in-progress")
async def get_in_progress_assessment(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Retrieve an actively running assessment session if one exists."""
    user_id_str = current_user.get("id")
    stmt = (
        select(UserAssessment)
        .options(selectinload(UserAssessment.template))
        .where(UserAssessment.user_id == UUID(user_id_str))
        .where(UserAssessment.status == "in_progress")
        .limit(1)
    )
    result = await db.execute(stmt)
    assessment = result.scalars().first()
    
    if not assessment:
        raise HTTPException(status_code=404, detail="No in-progress assessment found")
        
    return {
        "id": str(assessment.id),
        "assessment_template_id": str(assessment.assessment_template_id),
        "title": assessment.template.title,
        "started_at": assessment.started_at,
        "current_question_index": assessment.current_question_index
    }

@router.get("/{id}")
async def get_assessment_details(
    id: UUID, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get assessment metadata and all logical questions."""
    stmt = select(AssessmentTemplate).where(AssessmentTemplate.id == id)
    result = await db.execute(stmt)
    template = result.scalars().first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Assessment not found")
        
    # Lazy load questions manually due to mapping
    q_stmt = select(Question).where(Question.assessment_template_id == id)
    q_res = await db.execute(q_stmt)
    questions = q_res.scalars().all()
    
    return {
        "id": str(template.id),
        "title": template.title,
        "role_target": template.role_target,
        "question_count": template.question_count,
        "questions": [
            {
                "id": str(q.id),
                "text": q.text,
                "type": q.question_type,
                "options": q.options,
                "difficulty": q.difficulty
            }
            for q in questions
        ]
    }

@router.post("/{id}/start")
async def start_assessment(
    id: UUID, 
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new UserAssessment tracking session."""
    user_id = UUID(current_user.get("id"))
    
    # Check if exists and active
    stmt = select(AssessmentTemplate).where(AssessmentTemplate.id == id).where(AssessmentTemplate.is_active == True)
    res = await db.execute(stmt)
    template = res.scalars().first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Assessment template not found or inactive")
        
    # Check if user already has an in-progress session for this template
    check_stmt = select(UserAssessment).where(
        UserAssessment.user_id == user_id,
        UserAssessment.assessment_template_id == id,
        UserAssessment.status == "in_progress"
    )
    check_res = await db.execute(check_stmt)
    existing = check_res.scalars().first()
    
    if existing:
        return {"session_id": str(existing.id), "message": "Resumed existing session", "started_at": existing.started_at}

    new_assessment = UserAssessment(
        user_id=user_id,
        assessment_template_id=id,
        status="in_progress",
        started_at=datetime.utcnow(),
        is_adaptive=True
    )
    
    db.add(new_assessment)
    await db.commit()
    await db.refresh(new_assessment)
    
    return {"session_id": str(new_assessment.id), "started_at": new_assessment.started_at, "status": new_assessment.status}

@router.post("/{id}/answer")
async def submit_answer(
    id: UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Submit an answer to a question and get the next adaptive question back.
    Expects json body: { "session_id": "...", "question_id": "...", "answer": "...", "time_spent_seconds": 15 }
    """
    user_id = UUID(current_user.get("id"))
    session_id = UUID(payload.get("session_id"))
    question_id = UUID(payload.get("question_id"))
    answer_val = payload.get("answer")
    time_spent = payload.get("time_spent_seconds", 0)
    
    # Validate session
    session_stmt = select(UserAssessment).where(UserAssessment.id == session_id).where(UserAssessment.user_id == user_id)
    session_res = await db.execute(session_stmt)
    user_assessment = session_res.scalars().first()
    
    if not user_assessment or user_assessment.status != "in_progress":
        raise HTTPException(status_code=400, detail="Invalid session or not in progress")
        
    if user_assessment.assessment_template_id != id:
        raise HTTPException(status_code=400, detail="Mismatching template")
        
    # Get question
    q_stmt = select(Question).where(Question.id == question_id)
    q_res = await db.execute(q_stmt)
    question = q_res.scalars().first()
    
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
        
    # Grade answer
    # Assuming simple multiple choice matching for this prototype
    is_correct = (answer_val == question.correct_answer)
    score = 1.0 if is_correct else 0.0
    
    new_answer = UserAnswer(
        user_assessment_id=session_id,
        question_id=question_id,
        answer=answer_val,
        is_correct=is_correct,
        score=score,
        time_spent_seconds=time_spent
    )
    db.add(new_answer)
    
    # Increment counter
    user_assessment.current_question_index += 1
    user_assessment.time_spent_seconds += time_spent
    await db.commit()
    
    # Determine Next Question using adaptive engine
    ans_stmt = select(UserAnswer).where(UserAnswer.user_assessment_id == session_id)
    ans_res = await db.execute(ans_stmt)
    previous_answers = list(ans_res.scalars().all())
    
    all_q_stmt = select(Question).where(Question.assessment_template_id == id)
    all_q_res = await db.execute(all_q_stmt)
    available_questions = list(all_q_res.scalars().all())
    
    next_q = AdaptiveAssessmentEngine.select_next_question(
        user_assessment=user_assessment,
        previous_answers=previous_answers,
        available_questions=available_questions
    )
    
    if not next_q:
        return {"completed": True, "message": "No more questions. Proceed to /complete"}
        
    return {
        "completed": False,
        "is_correct": is_correct, # Can be hidden in prod to prevent giving answers away
        "next_question": {
            "id": str(next_q.id),
            "text": next_q.text,
            "type": next_q.question_type,
            "options": next_q.options,
            "difficulty": next_q.difficulty
        }
    }

@router.post("/{id}/complete")
async def complete_assessment(
    id: UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Finalize an assessment, calculate final domain scores, update the SkillProfile,
    and publish a Kafka event.
    """
    user_id_str = current_user.get("id")
    user_id = UUID(user_id_str)
    session_id = UUID(payload.get("session_id"))
    
    # Validate
    session_stmt = select(UserAssessment).where(UserAssessment.id == session_id).where(UserAssessment.user_id == user_id)
    session_res = await db.execute(session_stmt)
    user_assessment = session_res.scalars().first()
    
    if not user_assessment or user_assessment.status != "in_progress":
        raise HTTPException(status_code=400, detail="Valid in-progress session required to complete")
        
    # Update Session status
    user_assessment.status = "completed"
    user_assessment.completed_at = datetime.utcnow()
    
    # Get answers and questions
    ans_stmt = select(UserAnswer).where(UserAnswer.user_assessment_id == session_id)
    ans_res = await db.execute(ans_stmt)
    answers = list(ans_res.scalars().all())
    
    q_stmt = select(Question).where(Question.assessment_template_id == id)
    q_res = await db.execute(q_stmt)
    questions = list(q_res.scalars().all())
    
    # Calculate domain scores
    new_scores = AdaptiveAssessmentEngine.calculate_score(answers, questions)
    
    # Count answers per domain
    q_dict = {q.id: q for q in questions}
    counts = {}
    for a in answers:
        qd = q_dict.get(a.question_id)
        if qd:
            dom = str(qd.skill_domain_id) if qd.skill_domain_id else "general"
            counts[dom] = counts.get(dom, 0) + 1
            
    # Fetch/Create SkillProfile
    sp_stmt = select(SkillProfile).where(SkillProfile.user_id == user_id)
    sp_res = await db.execute(sp_stmt)
    skill_profile = sp_res.scalars().first()
    
    if not skill_profile:
        skill_profile = SkillProfile(user_id=user_id)
        db.add(skill_profile)
        
    # Update Profile
    skill_profile = AdaptiveAssessmentEngine.update_skill_profile(
        profile=skill_profile,
        new_scores=new_scores,
        question_counts=counts
    )
    
    await db.commit()
    await db.refresh(skill_profile)
    
    # Publish to Kafka
    # Prepare serializable dict
    profile_data = {
        "id": str(skill_profile.id),
        "user_id": str(skill_profile.user_id),
        "skills": skill_profile.skills,
        "overall_score": skill_profile.overall_score
    }
    
    await publish_assessment_completed(
        user_id=user_id_str,
        assessment_id=str(session_id),
        skill_profile=profile_data
    )
    
    return {
        "status": "completed",
        "scores": new_scores,
        "overall_score": skill_profile.overall_score
    }
