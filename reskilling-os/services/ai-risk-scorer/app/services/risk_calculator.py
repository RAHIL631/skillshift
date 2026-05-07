import math
from typing import Dict, Any, List
from app.models import RoleRiskProfile, RiskLevel, RiskCategory

class AIRiskCalculator:
    """
    Engine for calculating the AI displacement probability of a job role
    and tailoring it to a specific user's skill set.
    """

    @classmethod
    def calculate_displacement_risk(cls, role_data: dict) -> RoleRiskProfile:
        """
        Calculates the 0-100 base score for a generic role using 4 factors.
        
        Expected dictionary keys in role_data:
        - role_name (str)
        - tasks (list of dict: {task: str, automation_risk: float (0-1)})
        - ai_exposure_score (float 0-100)
        - job_posting_trend (float percent, e.g., -15.0)
        - physical_demand_score (float 0-100)
        - social_demand_score (float 0-100)
        - creativity_demand_score (float 0-100)
        - safe_skills (list of str)
        - at_risk_skills (list of str)
        """
        # Factor 1: Task Automation Score (35% weight)
        tasks = role_data.get("tasks", [])
        if tasks:
            avg_task_risk = sum(t.get("automation_risk", 0.0) for t in tasks) / len(tasks)
        else:
            avg_task_risk = 0.5 # Default middle ground if no tasks
        f1_score = avg_task_risk * 100.0
        
        # Factor 2: AI Tool Penetration (25% weight)
        f2_score = float(role_data.get("ai_exposure_score", 50.0))
        
        # Factor 3: Job Market Signal (20% weight)
        # Trend -> Score mapping: -30 trend = 90 score, 0 = 50, +20 = 10
        # Equation: score = 50 - (trend * 1.33)
        trend = float(role_data.get("job_posting_trend", 0.0))
        f3_score = 50.0 - (trend * 1.333)
        f3_score = max(0.0, min(100.0, f3_score)) # clamp 0-100
        
        # Factor 4: Bottleneck Protections (20% weight, reduces risk)
        phys = float(role_data.get("physical_demand_score", 0.0))
        soc = float(role_data.get("social_demand_score", 0.0))
        crea = float(role_data.get("creativity_demand_score", 0.0))
        # Aggregate protections - average them for the overall bottleneck strength
        bottleneck_score = (phys + soc + crea) / 3.0
        # To make it a risk additive factor: (100 - bottleneck)
        f4_score = 100.0 - bottleneck_score
        
        # Final weighted sum
        final_score = (f1_score * 0.35) + (f2_score * 0.25) + (f3_score * 0.20) + (f4_score * 0.20)
        final_score = max(0.0, min(100.0, round(final_score, 2)))
        
        # Assign Risk Level
        if final_score < 20:
            level = RiskLevel.very_low
            cat = RiskCategory.safe
        elif final_score < 40:
            level = RiskLevel.low
            cat = RiskCategory.augmented
        elif final_score < 60:
            level = RiskLevel.medium
            cat = RiskCategory.partially_at_risk
        elif final_score < 80:
            level = RiskLevel.high
            cat = RiskCategory.partially_at_risk
        else:
            level = RiskLevel.critical
            cat = RiskCategory.fully_at_risk
            
        profile = RoleRiskProfile(
            role_name=role_data["role_name"],
            displacement_risk_score=final_score,
            risk_level=level.value,
            risk_category=cat.value,
            automation_probability=round(avg_task_risk, 3),
            physical_demand_score=phys,
            social_demand_score=soc,
            creativity_demand_score=crea,
            ai_exposure_score=f2_score,
            job_posting_trend=trend,
            tasks=tasks,
            safe_skills=role_data.get("safe_skills", []),
            at_risk_skills=role_data.get("at_risk_skills", [])
        )
        return profile

    @classmethod
    def calculate_personal_risk(cls, role_risk: RoleRiskProfile, skill_profile: dict) -> float:
        """
        Adjusts role risk based on the USER's specific skill mix.
        If user has strong skills in the 'safe_skills' set -> lower risk.
        If user only has 'at_risk_skills' -> higher risk.
        Returns adjusted score (can differ +-20 from base role score).
        """
        base_score = role_risk.displacement_risk_score
        user_skills = skill_profile.get("skills", {})
        
        # Convert user skills domain IDs/keys to lowercase strings for simplistic matching against safe_skills labels
        # In a real app, skill taxonomy IDs would match exactly.
        user_skill_names = [k.lower() for k in user_skills.keys()] 
        
        safe_matches = sum(1 for s in role_risk.safe_skills if s.lower() in user_skill_names)
        risk_matches = sum(1 for s in role_risk.at_risk_skills if s.lower() in user_skill_names)
        
        # Simple adjustment delta based on ratio of safe vs at-risk skills possessed
        total_eval = safe_matches + risk_matches
        if total_eval == 0:
            return base_score # No data to adjust
            
        # If they have all safe skills and no at-risk skills, max benefit is -20
        # If they have all at-risk skills and no safe skills, max penalty is +20
        ratio = (risk_matches - safe_matches) / total_eval # Range [-1.0, 1.0]
        adjustment = ratio * 20.0
        
        personal_score = base_score + adjustment
        return max(0.0, min(100.0, round(personal_score, 2)))

    @classmethod
    def estimate_timeline(cls, risk_score: float, industry_trend: float = 0.0) -> int:
        """
        Returns estimated months_to_significant_impact based on score.
        High risk -> fast timeline. Low risk -> long timeline.
        """
        if risk_score >= 80:
            months = 12
        elif risk_score >= 60:
            months = 36
        elif risk_score >= 40:
            months = 60
        elif risk_score >= 20:
            months = 120
        else:
            months = 240 # 20 years
            
        # Accelerate slightly if industry is trending negatively on jobs
        if industry_trend < 0:
            months = int(months * 0.8)
            
        return max(6, months) # At least 6 months
