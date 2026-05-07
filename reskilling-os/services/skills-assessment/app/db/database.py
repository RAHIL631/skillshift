import os
from shared.db.database import create_async_db_engine, get_async_session_factory, get_async_db_session, Base

DATABASE_URL = os.getenv("DATABASE_URL")
SCHEMA_NAME = os.getenv("DB_SCHEMA", "skills")

engine = create_async_db_engine(DATABASE_URL, SCHEMA_NAME)
AsyncSessionLocal = get_async_session_factory(engine)

async def get_db():
    async for session in get_async_db_session(AsyncSessionLocal):
        yield session
