import uuid
import json
import random
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5433/reskilling_risk"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding role risk profiles...")
        roles = [
            "Data Entry Clerk", "Administrative Assistant", "Customer Service Rep",
            "Warehouse Associate", "Truck Driver", "Accountant", "Software Engineer",
            "Product Manager", "UX Designer", "Marketing Specialist", "Sales Representative",
            "HR Manager", "Financial Analyst", "Operations Manager", "Data Scientist"
            # Add more to reach ~50 or just loop
        ]
        
        # Expand roles list to 50
        for i in range(len(roles), 50):
            roles.append(f"Specialized Role {i}")

        for role in roles:
            risk_score = round(random.uniform(10, 95), 2)
            risk_level = "High" if risk_score > 70 else "Medium" if risk_score > 40 else "Low"
            
            conn.execute(
                text("INSERT INTO role_risk_profiles (role_name, risk_score, risk_level, tasks) VALUES (:name, :score, :level, :tasks) ON CONFLICT (role_name) DO NOTHING"),
                {
                    "name": role,
                    "score": risk_score,
                    "level": risk_level,
                    "tasks": json.dumps(["Task 1", "Task 2", "Task 3"])
                }
            )
        
        print("Seeding sample user snapshots...")
        for _ in range(10):
            conn.execute(
                text("INSERT INTO user_risk_snapshots (id, user_id, role_name, personal_score) VALUES (:id, :u_id, :r_name, :score)"),
                {
                    "id": str(uuid.uuid4()),
                    "u_id": str(uuid.uuid4()),
                    "r_name": random.choice(roles),
                    "score": round(random.uniform(10, 95), 2)
                }
            )

        conn.commit()
    print("Seed data for AI Risk Scorer complete!")

if __name__ == "__main__":
    seed_data()
