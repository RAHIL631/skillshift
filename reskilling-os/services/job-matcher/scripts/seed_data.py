import uuid
import json
import random
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5435/reskilling_jobs"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding employers...")
        employers = [
            {"id": str(uuid.uuid4()), "user_id": str(uuid.uuid4()), "company_name": "Tech Corp", "industry": "Technology"},
            {"id": str(uuid.uuid4()), "user_id": str(uuid.uuid4()), "company_name": "Health inc", "industry": "Healthcare"},
            {"id": str(uuid.uuid4()), "user_id": str(uuid.uuid4()), "company_name": "Finance Hub", "industry": "Finance"},
        ]
        employer_ids = []
        for emp in employers:
            conn.execute(
                text("INSERT INTO employers (id, user_id, company_name, industry) VALUES (:id, :u_id, :name, :industry)"),
                {"id": emp["id"], "u_id": emp["user_id"], "name": emp["company_name"], "industry": emp["industry"]}
            )
            employer_ids.append(emp["id"])
        
        print("Seeding job postings...")
        titles = ["Software Engineer", "Project Manager", "Data Analyst", "Sales Exec", "HR Specialist"]
        for i in range(20):
            job_id = str(uuid.uuid4())
            conn.execute(
                text("INSERT INTO job_postings (id, employer_id, title, requirements, salary_min, salary_max, status) VALUES (:id, :emp_id, :title, :reqs, :min, :max, :status)"),
                {
                    "id": job_id,
                    "emp_id": random.choice(employer_ids),
                    "title": random.choice(titles) + f" {i}",
                    "reqs": json.dumps(["Requirement 1", "Requirement 2"]),
                    "min": 50000 + (i * 1000),
                    "max": 80000 + (i * 1000),
                    "status": "open"
                }
            )

        conn.commit()
    print("Seed data for Job Matcher complete!")

if __name__ == "__main__":
    seed_data()
