from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.models import SkillBasedProfile, JobPosting, JobMatch

class SkillsBasedMatcher:
    """
    Core engine evaluating objective skill data against employer requirements.
    Calculates a 0-100 score based on 4 weighted factors.
    """

    @classmethod
    def calculate_match_score(cls, worker: SkillBasedProfile, job: JobPosting) -> dict:
        """
        1. Required Skills (50%)
        2. Nice-to-Have Skills (20%)
        3. Preferences (20%)
        4. Trajectory (10%)
        """
        worker_skills = {
            s.get("skill_name", "").lower(): s.get("score", 0.0) 
            for s in worker.verified_skills
        }
        
        # 1. Required Skills Match (50% weight)
        req_skills = job.required_skills
        req_score = 0.0
        missing_required = []
        strengths = []
        
        if req_skills:
            total_req_ratio = 0.0
            for req in req_skills:
                skill_name = req.get("skill_name", "").lower()
                min_score = float(req.get("min_proficiency_score", 50.0))
                
                worker_score = worker_skills.get(skill_name)
                
                if worker_score is None:
                    # Missing entirely
                    missing_required.append(
                        {"skill": skill_name, "required_score": min_score, "worker_score": 0.0}
                    )
                    # 0 points for this skill if is_required
                    if not req.get("is_required", True):
                         total_req_ratio += 0.3 # Partial credit if actually just nice-to-have mixed in
                else:
                    ratio = worker_score / min_score
                    if ratio > 1.2:
                        strengths.append(skill_name)
                    # Cap at 1.0 (100%)
                    total_req_ratio += min(ratio, 1.0)
            
            # Average required coverage
            req_score = (total_req_ratio / len(req_skills)) * 100.0
        else:
            req_score = 100.0 # No required skills = auto pass

        # 2. Nice-to-Have Skills (20% weight)
        opt_skills = job.nice_to_have_skills
        opt_score = 0.0
        if opt_skills:
            total_opt_ratio = 0.0
            for opt in opt_skills:
                 skill_name = opt.get("skill_name", "").lower()
                 min_score = float(opt.get("min_proficiency_score", 50.0))
                 worker_score = worker_skills.get(skill_name)
                 
                 if worker_score is None:
                     total_opt_ratio += 0.3 # Small base credit (beneficial doubt)
                 else:
                     ratio = worker_score / min_score
                     total_opt_ratio += min(ratio, 1.0)
            opt_score = (total_opt_ratio / len(opt_skills)) * 100.0
        else:
            opt_score = 100.0
            
        # 3. Preferences Match (20% weight)
        pref_score = 100.0
        
        # Remote match penalty
        if job.remote_type != worker.remote_preference and worker.remote_preference != "hybrid":
             # E.g. job onsite, worker wants remote
             pref_score -= 40.0
             
        # Salary mismatch penalty
        if job.salary_max and worker.min_salary_expectation > job.salary_max:
             pref_score -= 30.0
             
        pref_score = max(0.0, pref_score)

        # 4. Growth Trajectory (10% weight)
        # Check if worker has completed learning paths indicating upward momentum
        traj_score = 50.0 # Baseline
        if len(worker.completed_paths) > 0:
            traj_score += 25.0
        if len(worker.earned_certificates) > 0:
            traj_score += 25.0
            
        # Final aggregation
        total_score = (req_score * 0.50) + (opt_score * 0.20) + (pref_score * 0.20) + (traj_score * 0.10)
        
        return {
            "total_score": round(max(0.0, min(100.0, total_score)), 2),
            "breakdown": {
                "required_skills": round(req_score, 2),
                "nice_to_have": round(opt_score, 2),
                "preferences": round(pref_score, 2),
                "trajectory": round(traj_score, 2)
            },
            "missing_required_skills": missing_required,
            "strengths": strengths
        }

    @classmethod
    async def find_matches_for_worker(cls, worker_id: str, db: AsyncSession, min_score: int = 60) -> List[JobMatch]:
        """
        Scan active job postings, calculate scores, return top matches.
        Updates or creates `JobMatch` records to cache the results.
        """
        worker_stmt = select(SkillBasedProfile).where(SkillBasedProfile.worker_id == worker_id)
        res = await db.execute(worker_stmt)
        worker = res.scalars().first()
        
        if not worker:
            return []
            
        # Get active jobs
        job_stmt = select(JobPosting).where(JobPosting.status == "active")
        job_res = await db.execute(job_stmt)
        active_jobs = job_res.scalars().all()
        
        matches_found = []
        for job in active_jobs:
            calc_result = cls.calculate_match_score(worker, job)
            score = calc_result["total_score"]
            
            if score >= min_score:
                # Upsert match record
                match_stmt = select(JobMatch).where(
                    JobMatch.worker_id == worker_id, 
                    JobMatch.job_posting_id == job.id
                )
                m_res = await db.execute(match_stmt)
                match = m_res.scalars().first()
                
                if match:
                    match.match_score = score
                    match.match_breakdown = calc_result["breakdown"]
                    match.skill_match_score = calc_result["breakdown"]["required_skills"]
                    match.preference_match_score = calc_result["breakdown"]["preferences"]
                    match.trajectory_score = calc_result["breakdown"]["trajectory"]
                    match.missing_skills = calc_result["missing_required_skills"]
                else:
                    match = JobMatch(
                        worker_id=worker.worker_id,
                        job_posting_id=job.id,
                        match_score=score,
                        match_breakdown=calc_result["breakdown"],
                        skill_match_score=calc_result["breakdown"]["required_skills"],
                        preference_match_score=calc_result["breakdown"]["preferences"],
                        trajectory_score=calc_result["breakdown"]["trajectory"],
                        missing_skills=calc_result["missing_required_skills"]
                    )
                    db.add(match)
                matches_found.append(match)
                
        await db.commit()
        
        # Sort output by highest score
        return sorted(matches_found, key=lambda x: x.match_score, reverse=True)

    @classmethod
    async def find_candidates_for_job(cls, job_id: str, db: AsyncSession, limit: int = 50) -> List[JobMatch]:
        """
        Scan public skill profiles to find top candidates for an employer's job.
        Usually relies on pre-computed JobMatches or recalculates on the fly.
        """
        # We rely on the pre-computed JobMatch tables acting as our fast cache
        stmt = (
             select(JobMatch)
             .where(JobMatch.job_posting_id == job_id)
             .order_by(desc(JobMatch.match_score))
             .limit(limit)
        )
        res = await db.execute(stmt)
        return res.scalars().all()
