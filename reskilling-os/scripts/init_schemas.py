import os
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

SCHEMAS = [
    "auth_app", "skills", "risk", "paths", "certs", 
    "jobs", "notifications", "analytics"
]

async def create_schemas():
    engine = create_async_engine(DATABASE_URL)
    async with engine.begin() as conn:
        for schema in SCHEMAS:
            print(f"Creating schema: {schema}")
            await conn.execute(text(f"CREATE SCHEMA IF NOT EXISTS {schema};"))
    await engine.dispose()
    print("All schemas verified/created.")

if __name__ == "__main__":
    asyncio.run(create_schemas())
