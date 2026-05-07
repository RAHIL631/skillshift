import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

from app.db.database import DATABASE_URL, Base
from app.models import SkillDomain, AssessmentTemplate, Question

# Setup async engine for script specifically
engine = create_async_engine(DATABASE_URL, echo=True)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# Sample 5 Assessment Definitions mapping to Roles
ASSESSMENTS = [
    {
        "title": "Python Developer Core Skills",
        "role_target": "Python Developer",
        "question_count": 20,
        "difficulty_level": "intermediate",
        "estimated_minutes": 45,
        "domain_names": ["Python", "Algorithms", "Software Design"]
    },
    {
        "title": "Data Analyst Fundamentals",
        "role_target": "Data Analyst",
        "question_count": 20,
        "difficulty_level": "beginner",
        "estimated_minutes": 30,
        "domain_names": ["SQL", "Data Visualization", "Statistics"]
    },
    {
        "title": "Product Management Basics",
        "role_target": "Product Manager",
        "question_count": 20,
        "difficulty_level": "intermediate",
        "estimated_minutes": 40,
        "domain_names": ["Agile", "User Research", "Roadmapping"]
    },
    {
        "title": "UX Designer Proficiency",
        "role_target": "UX Designer",
        "question_count": 20,
        "difficulty_level": "intermediate",
        "estimated_minutes": 60,
        "domain_names": ["Prototyping", "User Interviews", "Figma"]
    },
    {
        "title": "DevOps Foundations",
        "role_target": "DevOps Engineer",
        "question_count": 20,
        "difficulty_level": "advanced",
        "estimated_minutes": 60,
        "domain_names": ["Docker", "Kubernetes", "CI/CD"]
    }
]

def generate_questions_for_template(template: AssessmentTemplate, domains: list[SkillDomain]) -> list[Question]:
    """Generates 20 mock questions corresponding to the domains of the template."""
    questions = []
    import random
    
    for i in range(1, 21):
        domain = random.choice(domains)
        # Vary difficulty cyclically
        diff = (i % 5) + 1
        
        q = Question(
            assessment_template_id=template.id,
            text=f"[{template.role_target}] Sample mock question #{i} testing {domain.name} mastery?",
            question_type="multiple_choice",
            options=["Option A", "Option B", "Option C", "Option D"],
            correct_answer="Option A",
            skill_domain_id=domain.id,
            difficulty=diff,
            time_limit_seconds=60,
            explanation=f"Option A is correct because it directly solves the {domain.name} problem efficiently."
        )
        questions.append(q)
    return questions

async def run_seed():
    """
    Seeds the database with Skill Domains, Assessment Templates, and associated Questions.
    """
    async with engine.begin() as conn:
        print("Creating schemas...")
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
        
    async with AsyncSessionLocal() as session:
        print("Seeding starting...")
        
        # 1. Create unique skill domains
        all_domain_names = set()
        for a in ASSESSMENTS:
            all_domain_names.update(a["domain_names"])
            
        domains = {}
        for d_name in all_domain_names:
            domain = SkillDomain(name=d_name, category="technical")
            session.add(domain)
            domains[d_name] = domain
            
        await session.flush() # flush to get IDs
        
        # 2. Create Assessment templates and questions
        for a_data in ASSESSMENTS:
            domain_ids = [str(domains[n].id) for n in a_data["domain_names"]]
            
            template = AssessmentTemplate(
                title=a_data["title"],
                role_target=a_data["role_target"],
                question_count=a_data["question_count"],
                difficulty_level=a_data["difficulty_level"],
                estimated_minutes=a_data["estimated_minutes"],
                skill_domains=domain_ids
            )
            session.add(template)
            await session.flush()
            
            # Fetch local domain objects to assign
            template_domains = [domains[n] for n in a_data["domain_names"]]
            
            questions = generate_questions_for_template(template, template_domains)
            session.add_all(questions)
            
        # Commit to db
        await session.commit()
        print("Seeding complete! Added 5 assessment templates with 20 questions each.")

if __name__ == "__main__":
    asyncio.run(run_seed())
