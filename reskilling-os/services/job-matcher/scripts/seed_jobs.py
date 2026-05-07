import asyncio
import uuid
import random
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from faker import Faker

from app.db.database import DATABASE_URL, Base
from app.db.elasticsearch_client import setup_elasticsearch, index_job_posting
from app.models import JobPosting, JobStatus, RemoteType, EmploymentType, EducationRequirement

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
fake = Faker()

def generate_skills():
    domains = [
        ("Python Programming", "python", 50, 90),
        ("Data Analysis", "data-analysis", 40, 80),
        ("React/Frontend", "react", 60, 85),
        ("Cloud Architecture", "cloud", 50, 80),
        ("Digital Marketing", "marketing", 40, 75),
        ("Project Management", "pm", 50, 80),
        ("UI/UX Design", "ux", 60, 90),
        ("Cybersecurity", "security", 70, 95)
    ]
    
    req_count = random.randint(1, 4)
    nice_count = random.randint(0, 2)
    
    # Shuffle and pick
    random.shuffle(domains)
    req_skills = domains[:req_count]
    nice_skills = domains[req_count:req_count+nice_count]
    
    def format_skill(s, is_req):
        return {
            "skill_domain_id": str(uuid.uuid4()), # Mock IDs
            "skill_name": s[0],
            "min_proficiency_score": random.randint(s[2], s[3]),
            "is_required": is_req
        }
        
    return (
        [format_skill(s, True) for s in req_skills],
        [format_skill(s, False) for s in nice_skills]
    )

async def run_seed():
    print("Initializing Elasticsearch indexes...")
    await setup_elasticsearch()
    
    async with engine.begin() as conn:
        print("Creating Postgres schemas...")
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
        
    # Generate 20 Employers
    employer_ids = [uuid.uuid4() for _ in range(20)]
    companies = [fake.company() for _ in range(20)]
    
    job_titles = [
        "Software Engineer", "Data Scientist", "Product Manager", 
        "UX Designer", "DevOps Engineer", "Marketing Director",
        "Financial Analyst", "HR Business Partner", "Sales Executive",
        "Customer Success Lead", "Machine Learning Eng", "Frontend Dev",
        "Backend Developer", "Cloud Architect", "Security Analyst"
    ]
    
    print("Generating 100 Job Postings...")
    jobs = []
    
    async with AsyncSessionLocal() as session:
        for i in range(100):
            emp_idx = i % 20 # Distribute evenly
            title = random.choice(job_titles)
            req, nice = generate_skills()
            
            job = JobPosting(
                id=uuid.uuid4(),
                employer_id=employer_ids[emp_idx],
                title=f"{random.choice(['Senior ', 'Junior ', 'Lead ', ''])} {title}",
                company_name=companies[emp_idx],
                description=fake.text(max_nb_chars=800),
                location=fake.city() + ", " + fake.state_abbr(),
                remote_type=random.choice(list(RemoteType)).value,
                employment_type=random.choice(list(EmploymentType)).value,
                salary_min=random.randint(50, 120) * 1000.0,
                salary_max=random.randint(130, 250) * 1000.0,
                salary_currency="USD",
                salary_period="yearly",
                required_skills=req,
                nice_to_have_skills=nice,
                experience_years_min=random.randint(0, 5),
                education_requirement=random.choice(list(EducationRequirement)).value,
                benefits=["Health Insurance", "401k", "Unlimited PTO"][:random.randint(1,3)],
                culture_tags=["Fast-paced", "Innovative", "Remote-first"][:random.randint(1,3)],
                application_deadline=datetime.utcnow() + timedelta(days=random.randint(10, 60)),
                status=JobStatus.active.value,
                view_count=random.randint(0, 500),
                application_count=random.randint(0, 50)
            )
            jobs.append(job)
            session.add(job)
            
        await session.commit()
        
        print("Syncing inserted jobs to Elasticsearch...")
        for j in jobs:
            es_doc = {
                "id": str(j.id),
                "employer_id": str(j.employer_id),
                "title": j.title,
                "company_name": j.company_name,
                "description": j.description,
                "location": j.location,
                "remote_type": j.remote_type,
                "salary_min": j.salary_min,
                "salary_max": j.salary_max,
                "status": j.status,
                "required_skills": j.required_skills
            }
            await index_job_posting(es_doc)
            
        print("Seed Complete! 20 Employers and 100 Jobs created in PG and ES.")

if __name__ == "__main__":
    asyncio.run(run_seed())
