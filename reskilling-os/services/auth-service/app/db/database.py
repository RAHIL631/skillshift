import os
from shared.db.database import create_db_engine, get_session_factory, get_db_session, Base

# Use shared logic with service-specific schema
DATABASE_URL = os.getenv("DATABASE_URL")
SCHEMA_NAME = os.getenv("DB_SCHEMA", "auth")

engine = create_db_engine(DATABASE_URL, SCHEMA_NAME)
SessionLocal = get_session_factory(engine)

def get_db():
    return get_db_session(SessionLocal)
