import uuid
from datetime import datetime, timedelta
from sqlalchemy import create_engine, text

# Connection string
DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5431/reskilling_auth"

engine = create_engine(DATABASE_URL)

def seed_data():
    users = [
        # 5 Workers
        {"id": str(uuid.uuid4()), "email": "worker1@example.com", "role": "worker"},
        {"id": str(uuid.uuid4()), "email": "worker2@example.com", "role": "worker"},
        {"id": str(uuid.uuid4()), "email": "worker3@example.com", "role": "worker"},
        {"id": str(uuid.uuid4()), "email": "worker4@example.com", "role": "worker"},
        {"id": str(uuid.uuid4()), "email": "worker5@example.com", "role": "worker"},
        # 3 Employers
        {"id": str(uuid.uuid4()), "email": "employer1@example.com", "role": "employer"},
        {"id": str(uuid.uuid4()), "email": "employer2@example.com", "role": "employer"},
        {"id": str(uuid.uuid4()), "email": "employer3@example.com", "role": "employer"},
        # 2 Admins
        {"id": str(uuid.uuid4()), "email": "admin1@example.com", "role": "admin"},
        {"id": str(uuid.uuid4()), "email": "admin2@example.com", "role": "admin"},
    ]

    with engine.connect() as conn:
        print("Seeding users...")
        for user in users:
            conn.execute(
                text("INSERT INTO users (id, email, hashed_password, role, is_verified) VALUES (:id, :email, :password, :role, :is_verified) ON CONFLICT (email) DO NOTHING"),
                {
                    "id": user["id"],
                    "email": user["email"],
                    "password": "hashed_password_placeholder",
                    "role": user["role"],
                    "is_verified": True
                }
            )
        conn.commit()
    print("Seeding complete!")

if __name__ == "__main__":
    seed_data()
