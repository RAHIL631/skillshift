import uuid
import json
from datetime import datetime, timedelta
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5436/reskilling_certs"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding certificate templates...")
        templates = [
            {"name": "Certified Data Analyst", "domains": json.dumps(["Data Science", "SQL"]), "score": 80.0},
            {"name": "Cloud Practitioner", "domains": json.dumps(["Cloud Computing", "Infra"]), "score": 75.0},
            {"name": "Secure Coder", "domains": json.dumps(["Cybersecurity", "Development"]), "score": 85.0},
        ]
        template_ids = []
        for t in templates:
            result = conn.execute(
                text("INSERT INTO certificate_templates (name, skill_domains, required_score) VALUES (:name, :domains, :score) RETURNING id"),
                t
            )
            template_ids.append(result.fetchone()[0])
        
        print("Seeding sample certificates...")
        for i in range(5):
            conn.execute(
                text("INSERT INTO certificates (id, user_id, template_id, certificate_number, expires_at) VALUES (:id, :u_id, :t_id, :num, :expires)"),
                {
                    "id": str(uuid.uuid4()),
                    "u_id": str(uuid.uuid4()),
                    "t_id": random.choice(template_ids) if 'random' in locals() else template_ids[i % len(template_ids)],
                    "num": f"CERT-{2026}-{1000 + i}",
                    "expires": datetime.now() + timedelta(days=365)
                }
            )

        conn.commit()
    print("Seed data for Cert Engine complete!")

import random
if __name__ == "__main__":
    seed_data()
