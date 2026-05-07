import json
from uuid import UUID
from datetime import datetime
from typing import Dict, Any

from sqlalchemy.ext.asyncio import AsyncSession
from app.models import LearningPath, PathPhase, PathStep, PathPreferences
from app.services.claude_client import call_claude_for_path

class PathGenerator:
    """
    Coordinates the generation of a new learning path.
    Handles data prep, prompting the LLM, and parsing/saving the result.
    """

    @classmethod
    def calculate_skill_gaps(cls, current_skills: dict, target_role: str) -> dict:
        """
        Determines the delta between current skills and target role requirements.
        In a full system, this queries a taxonomy service. Here we simulate the logic.
        """
        # Mock requirement thresholds for the target role
        mock_requirements = {
            "python": 80.0,
            "sql": 70.0,
            "cloud architecture": 60.0,
            "agile": 50.0
        }
        
        gaps = {}
        for skill, req in mock_requirements.items():
            current = current_skills.get(skill, {}).get("score", 0.0)
            if current < req:
                gaps[skill] = {
                    "current_level": current,
                    "required_level": req,
                    "gap": round(req - current, 2)
                }
        return gaps

    @classmethod
    def build_path_generation_prompt(
        cls, 
        skill_gaps: dict, 
        preferences: PathPreferences, 
        risk_score: float, 
        target_role: str
    ) -> str:
        """
        Constructs the highly specific prompt required to generate the JSON structure.
        Crucial instruction for the LLM to follow the defined schema.
        """
        # Serialize preferences safely
        prefs_dict = {
            "hours_per_week": preferences.hours_per_week_available,
            "budget_usd": preferences.budget_usd_total,
            "learning_style": preferences.preferred_learning_style,
            "free_only": preferences.free_resources_only,
            "target_months": preferences.target_completion_months
        }
        
        prompt = f"""
        Generate a personalized reskilling learning path for a user transitioning into the role of '{target_role}'.
        Their current automation risk score is {risk_score} (0-100, where higher means faster urgency required).
        
        USER CONSTRAINTS:
        {json.dumps(prefs_dict, indent=2)}
        
        SKILL GAPS IDENTIFIED (Prioritize the largest gaps):
        {json.dumps(skill_gaps, indent=2)}
        
        REQUIREMENTS:
        1. Return ONLY valid JSON, no markdown, no preamble.
        2. Create exactly 3 to 4 phases that progressively build skills.
        3. Mix free and paid resources appropriately (respect the total budget constraint strictly).
        4. Include exactly 1 hands-on project per phase.
        5. Respect the hours_per_week constraint realistically when calculating duration_weeks.
        6. Include specific, real-world resource titles (e.g. "Python for Everybody - Coursera", "FastAPI Documentation").
        7. Add a final integration project in the last phase that proves job readiness.
        
        REQUIRED JSON SCHEMA:
        {{
            "title": "String (engaging path title)",
            "summary": "String (why this path works for them)",
            "total_weeks": Integer,
            "phases": [
                {{
                    "phase_number": Integer,
                    "title": "String",
                    "objective": "String (what user can do after)",
                    "duration_weeks": Integer,
                    "steps": [
                        {{
                            "step_number": Integer,
                            "title": "String",
                            "description": "String",
                            "type": "String (enum: course/project/reading/practice/assessment/mentorship)",
                            "resource_title": "String",
                            "resource_provider": "String",
                            "estimated_hours": Float,
                            "cost_usd": Float,
                            "is_required": Boolean,
                            "skills_covered": ["String"],
                            "completion_evidence": "String"
                        }}
                    ]
                }}
            ]
        }}
        """
        return prompt

    @classmethod
    async def enrich_with_real_resources(cls, path_data: dict, db: AsyncSession) -> dict:
        """
        Placeholder for a robust service that matches LLM titles to actual URL catalogs.
        For now, we inject dummy URLs based on the provider string.
        """
        # We will implement the real ResourceEnricher separately.
        from app.services.resource_enricher import ResourceEnricher
        return await ResourceEnricher.enrich(path_data, db)

    @classmethod
    async def save_learning_path(cls, user_id: UUID, from_role: str, target_role: str, risk_score: float, path_data: dict, db: AsyncSession) -> UUID:
        """
        Persists the generated hierarchical JSON into the relational database.
        """
        # Calculate total cost safely
        total_cost = 0.0
        for phase in path_data.get("phases", []):
            for step in phase.get("steps", []):
                total_cost += float(step.get("cost_usd", 0.0))
                
        # Create Path
        new_path = LearningPath(
            user_id=user_id,
            title=path_data.get("title", f"Transition to {target_role}"),
            from_role=from_role,
            to_role=target_role,
            risk_context_score=risk_score,
            total_duration_weeks=path_data.get("total_weeks", 12),
            estimated_cost_usd=total_cost,
            generation_metadata={"model": "claude-3-5-sonnet", "generated_at": datetime.utcnow().isoformat()}
        )
        db.add(new_path)
        await db.flush() # get ID
        
        # Create Phases and Steps
        prev_phase_id = None
        for p_idx, phase_data in enumerate(path_data.get("phases", [])):
            new_phase = PathPhase(
                learning_path_id=new_path.id,
                phase_number=phase_data.get("phase_number", p_idx + 1),
                title=phase_data.get("title", f"Phase {p_idx + 1}"),
                objective=phase_data.get("objective", ""),
                duration_weeks=phase_data.get("duration_weeks", 4),
                prerequisite_phase_id=prev_phase_id
            )
            db.add(new_phase)
            await db.flush()
            prev_phase_id = new_phase.id
            
            for s_idx, step_data in enumerate(phase_data.get("steps", [])):
                new_step = PathStep(
                    phase_id=new_phase.id,
                    step_number=step_data.get("step_number", s_idx + 1),
                    title=step_data.get("title", "Untitled Step"),
                    description=step_data.get("description", ""),
                    step_type=step_data.get("type", "course"), # ensure mapped to enum
                    resource_title=step_data.get("resource_title", ""),
                    resource_provider=step_data.get("resource_provider", ""),
                    resource_url=step_data.get("resource_url", ""), # Post-enrichment url
                    estimated_hours=float(step_data.get("estimated_hours", 0.0)),
                    cost_usd=float(step_data.get("cost_usd", 0.0)),
                    is_required=step_data.get("is_required", True),
                    skill_domains_covered=step_data.get("skills_covered", []),
                    completion_evidence=step_data.get("completion_evidence", "Self-report")
                )
                db.add(new_step)
                
        await db.commit()
        return new_path.id

    @classmethod
    async def generate_learning_path(
        cls,
        user_id: str,
        from_role: str,
        target_role: str,
        skill_profile: dict,
        risk_score: float,
        preferences: PathPreferences,
        db: AsyncSession
    ) -> UUID:
        """
        The main orchestration method triggered by the background task.
        """
        u_id = UUID(user_id)
        
        # 1. Gaps
        skill_gaps = cls.calculate_skill_gaps(skill_profile, target_role)
        
        # 2. Prompt
        prompt = cls.build_path_generation_prompt(skill_gaps, preferences, risk_score, target_role)
        
        # 3. LLM Generation
        raw_path_json = await call_claude_for_path(prompt)
        
        # 4. Enrichment
        enriched_path = await cls.enrich_with_real_resources(raw_path_json, db)
        
        # 5. DB Save
        path_id = await cls.save_learning_path(
            user_id=u_id,
            from_role=from_role,
            target_role=target_role,
            risk_score=risk_score,
            path_data=enriched_path,
            db=db
        )
        
        return path_id
