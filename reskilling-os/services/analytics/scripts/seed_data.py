import uuid
import json
from datetime import datetime, timedelta
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5438/reskilling_analytics"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding sample platform events...")
        event_types = ["page_view", "assessment_started", "assessment_completed", "job_view", "application_submitted"]
        
        for i in range(50):
            conn.execute(
                text("INSERT INTO platform_events (id, user_id, event_type, properties, timestamp) VALUES (:id, :u_id, :type, :props, :ts)"),
                {
                    "id": str(uuid.uuid4()),
                    "u_id": str(uuid.uuid4()),
                    "type": random.choice(event_types) if 'random' in locals() else event_types[i % len(event_types)],
                    "props": json.dumps({"session_id": str(uuid.uuid4())}),
                    "ts": datetime.now() - timedelta(minutes=random.randint(1, 10000) if 'random' in locals() else i * 10)
                }
            )

        print("Seeding daily metrics...")
        for i in range(7):
            date = (datetime.now() - timedelta(days=i)).date()
            conn.execute(
                text("INSERT INTO daily_metrics (date, metrics) VALUES (:date, :metrics) ON CONFLICT (date) DO NOTHING"),
                {
                    "date": date,
                    "metrics": json.dumps({"total_events": 100 + i, "active_users": 20 + i})
                }
            )

        conn.commit()
    print("Seed data for Analytics complete!")

import random
if __name__ == "__main__":
    seed_data()
