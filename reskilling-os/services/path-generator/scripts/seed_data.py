import uuid
import json
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5434/reskilling_paths"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding learning paths...")
        user_ids = [str(uuid.uuid4()) for _ in range(3)]
        
        for i, user_id in enumerate(user_ids):
            path_id = str(uuid.uuid4())
            conn.execute(
                text("INSERT INTO learning_paths (id, user_id, title, from_role, to_role, status) VALUES (:id, :u_id, :title, :from_r, :to_r, :status)"),
                {
                    "id": path_id,
                    "u_id": user_id,
                    "title": f"Path to {['Data Scientist', 'Cloud Architect', 'Cybersecurity Lead'][i]}",
                    "from_r": ["Data Analyst", "SysAdmin", "IT Support"][i],
                    "to_r": ["Data Scientist", "Cloud Architect", "Cybersecurity Lead"][i],
                    "status": "in_progress"
                }
            )
            
            # Seed 2 phases for each path
            for p in range(1, 3):
                result = conn.execute(
                    text("INSERT INTO path_phases (path_id, phase_number, title, duration_weeks) VALUES (:p_id, :p_num, :title, :duration) RETURNING id"),
                    {
                        "p_id": path_id,
                        "p_num": p,
                        "title": f"Phase {p}: Foundations",
                        "duration": 4 * p
                    }
                )
                phase_id = result.fetchone()[0]
                
                # Seed 3 steps per phase
                for s in range(1, 4):
                    conn.execute(
                        text("INSERT INTO path_steps (phase_id, step_number, title, type, resource_url, cost, status) VALUES (:ph_id, :s_num, :title, :type, :url, :cost, :status)"),
                        {
                            "ph_id": phase_id,
                            "s_num": s,
                            "title": f"Step {s}: Core Concepts",
                            "type": "course",
                            "url": "https://example.com/course",
                            "cost": 49.99,
                            "status": "pending"
                        }
                    )
        
        conn.commit()
    print("Seed data for Path Generator complete!")

if __name__ == "__main__":
    seed_data()
