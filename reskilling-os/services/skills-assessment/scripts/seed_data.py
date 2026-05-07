import uuid
import json
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5432/reskilling_skills"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding skill domains...")
        domains = [
            {"name": "Software Development", "category": "Tech", "description": "Core programming skills"},
            {"name": "Data Science", "category": "Tech", "description": "Analysis and ML"},
            {"name": "Project Management", "category": "Business", "description": "Agile and planning"},
            {"name": "Cloud Computing", "category": "Tech", "description": "AWS, Azure, GCP"},
            {"name": "Cybersecurity", "category": "Tech", "description": "Security best practices"},
        ]
        for d in domains:
            conn.execute(
                text("INSERT INTO skill_domains (name, category, description) VALUES (:name, :category, :description) ON CONFLICT DO NOTHING"),
                d
            )
        
        print("Seeding assessment templates and questions...")
        for i in range(1, 6):
            # Create template
            result = conn.execute(
                text("INSERT INTO assessment_templates (title, role_target, config) VALUES (:title, :role_target, :config) RETURNING id"),
                {
                    "title": f"Assessment {i}",
                    "role_target": f"Role {i}",
                    "config": json.dumps({"time_limit": 60, "passing_score": 70})
                }
            )
            template_id = result.fetchone()[0]
            
            # Create 20 questions for this template
            for j in range(1, 21):
                conn.execute(
                    text("INSERT INTO questions (template_id, text, type, options, correct_answer, difficulty) VALUES (:t_id, :text, :type, :options, :correct, :difficulty)"),
                    {
                        "t_id": template_id,
                        "text": f"Question {j} for Assessment {i}",
                        "type": "multiple_choice",
                        "options": json.dumps(["A", "B", "C", "D"]),
                        "correct": json.dumps("A"),
                        "difficulty": (j % 3) + 1
                    }
                )
        
        conn.commit()
    print("Seed data for Skills Assessment complete!")

if __name__ == "__main__":
    seed_data()
