import uuid
import json
from datetime import datetime
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5437/reskilling_notifications"
engine = create_engine(DATABASE_URL)

def seed_data():
    with engine.connect() as conn:
        print("Seeding sample notifications...")
        user_ids = [str(uuid.uuid4()) for _ in range(5)]
        
        for u_id in user_ids:
            # Seed pref
            conn.execute(
                text("INSERT INTO user_notif_prefs (user_id, email_enabled, push_enabled) VALUES (:u_id, true, true) ON CONFLICT DO NOTHING"),
                {"u_id": u_id}
            )
            
            # Seed 3 notifications per user
            for i in range(3):
                notif_id = str(uuid.uuid4())
                conn.execute(
                    text("INSERT INTO notifications (id, user_id, type, title, body, status) VALUES (:id, :u_id, :type, :title, :body, :status)"),
                    {
                        "id": notif_id,
                        "u_id": u_id,
                        "type": "alert",
                        "title": f"Test Notification {i}",
                        "body": "This is a sample notification for testing.",
                        "status": "sent"
                    }
                )

        conn.commit()
    print("Seed data for Notifications complete!")

if __name__ == "__main__":
    seed_data()
