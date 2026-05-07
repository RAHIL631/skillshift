"""
Adaptive Assessment Engine utilizing a simplified Item Response Theory (IRT) approach.
Handles next question selection, scoring, and skill profile updates.
"""
from typing import List, Dict, Any
from app.models import UserAssessment, UserAnswer, Question, SkillProfile

class AdaptiveAssessmentEngine:
    """
    Handles internal logic for assessment adaptivity, scoring calculations, 
    and updating the overall skill user profile.
    """
    
    @classmethod
    def select_next_question(
        cls, 
        user_assessment: UserAssessment, 
        previous_answers: List[UserAnswer],
        available_questions: List[Question]
    ) -> Question:
        """
        Uses simplified Item Response Theory (IRT) to select the next question
        that maximizes information gain based on previous performance.
        
        Logic algorithm:
        - Starts at medium difficulty (3).
        - If the last 2 questions were correct -> increase difficulty.
        - If the last 2 questions were incorrect -> decrease difficulty.
        - Selects an unanswered question matching the target difficulty.
        
        Args:
            user_assessment: The current in-progress UserAssessment
            previous_answers: List of previously submitted answers
            available_questions: List of all questions in the AssessmentTemplate

        Returns:
            Question: The next best question to ask the user.
        """
        answered_ids = {ans.question_id for ans in previous_answers}
        unanswered = [q for q in available_questions if q.id not in answered_ids]
        
        if not unanswered:
            return None # Assessment is complete based on questions available
            
        target_diff = 3 # base medium
        
        if len(previous_answers) >= 2:
            last_two = previous_answers[-2:]
            if all(ans.is_correct for ans in last_two):
                # Calculate actual difficulty of last question
                last_q = next((q for q in available_questions if q.id == last_two[-1].question_id), None)
                if last_q:
                    target_diff = min(5, last_q.difficulty + 1)
            elif all(not ans.is_correct for ans in last_two):
                last_q = next((q for q in available_questions if q.id == last_two[-1].question_id), None)
                if last_q:
                    target_diff = max(1, last_q.difficulty - 1)
                    
        # Find exact difficulty match, if not found then find closest
        closest_q = None
        min_diff = 999
        for q in unanswered:
            diff_delta = abs(q.difficulty - target_diff)
            if diff_delta < min_diff:
                min_diff = diff_delta
                closest_q = q
                
        return closest_q

    @classmethod
    def calculate_score(cls, answers: List[UserAnswer], questions: List[Question]) -> Dict[str, float]:
        """
        Calculates the score distributed by skill domain ID from a set of answers,
        weighting questions by their difficulty level.
        
        Args:
            answers: List of boolean graded answers.
            questions: Corresponding full questions objects map.

        Returns:
            dict: Mapping of skill_domain_id (UUID string) to calculated score (0-100 float).
        """
        q_map = {q.id: q for q in questions}
        
        # Aggregate by domain: {domain_id: {"earned": float, "max": float}}
        domain_aggregates = {}
        
        for ans in answers:
            if ans.question_id not in q_map:
                continue
                
            q = q_map[ans.question_id]
            domain_id_str = str(q.skill_domain_id) if q.skill_domain_id else "general"
            
            if domain_id_str not in domain_aggregates:
                domain_aggregates[domain_id_str] = {"earned": 0.0, "max": 0.0}
                
            # Weight is the difficulty 1-5
            weight = float(q.difficulty)
            domain_aggregates[domain_id_str]["max"] += weight
            
            if ans.is_correct:
                # ans.score represents partial credit if any, typically 1.0 for multiple choice
                domain_aggregates[domain_id_str]["earned"] += (weight * ans.score)
                
        # Finalize domain scores to 0-100 range
        final_scores = {}
        for dom, data in domain_aggregates.items():
            if data["max"] > 0:
                final_scores[dom] = round((data["earned"] / data["max"]) * 100.0, 2)
            else:
                final_scores[dom] = 0.0
                
        return final_scores

    @classmethod
    def estimate_confidence(cls, question_count: int, variance: float = 0.0) -> str:
        """
        Estimates confidence level of a score based on the sample size of questions.
        
        Args:
            question_count: number of questions assessed for a specific domain.
            variance: optional variability in answers.
            
        Returns:
            str: "low", "medium", or "high".
        """
        if question_count < 5:
            return "low"
        elif question_count <= 15:
            return "medium"
        else:
            return "high"

    @classmethod
    def update_skill_profile(
        cls, 
        profile: SkillProfile, 
        new_scores: Dict[str, float], 
        question_counts: Dict[str, int]
    ) -> SkillProfile:
        """
        Updates an existing SkillProfile with newly computed scores using an Exponential 
        Moving Average (EMA) algorithm. Weights are: 0.7 for new, 0.3 for existing.
        
        Args:
            profile: The SQLAlchemy Profile target.
            new_scores: The newly calculated scores per domain.
            question_counts: The number of questions answered per domain.
            
        Returns:
            SkillProfile: the mutated object.
        """
        import datetime
        
        ALPHA = 0.7 # Weight for the new assessment score
        
        skills_dict = profile.skills or {}
        
        for domain_id, new_score in new_scores.items():
            count = question_counts.get(domain_id, 0)
            confidence = cls.estimate_confidence(count)
            now_str = datetime.datetime.utcnow().isoformat()
            
            if domain_id in skills_dict:
                existing_score = skills_dict[domain_id].get("score", 0)
                # Apply EMA
                ema_score = (ALPHA * new_score) + ((1 - ALPHA) * existing_score)
                skills_dict[domain_id] = {
                    "score": round(ema_score, 2),
                    "confidence": confidence, # In real system, might maintain highest confidence
                    "last_assessed": now_str
                }
            else:
                skills_dict[domain_id] = {
                    "score": new_score,
                    "confidence": confidence,
                    "last_assessed": now_str
                }
                
        profile.skills = skills_dict
        
        # In a generic way, attempt to average overall scores (simplified for demo)
        if skills_dict:
            total_avg = sum([v["score"] for v in skills_dict.values()]) / len(skills_dict)
            profile.overall_score = round(total_avg, 2)
            
        return profile
