import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

def create_db_engine(database_url: str, schema: str = "public"):
    """
    Creates a synchronous SQLAlchemy engine configured for a specific PostgreSQL schema.
    """
    # Force search_path for sync engine
    return create_engine(
        database_url,
        connect_args={"options": f"-csearch_path={schema}"}
    )

def create_async_db_engine(database_url: str, schema: str = "public"):
    """
    Creates an asynchronous SQLAlchemy engine configured for a specific PostgreSQL schema.
    Applies the schema via the search_path option.
    """
    # Ensure URL is asyncpg compatible if it's not already
    if database_url.startswith("postgresql://"):
        database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)
        
    return create_async_engine(
        database_url,
        connect_args={"server_settings": {"search_path": schema}},
        echo=False,
        future=True
    )

def get_session_factory(engine):
    """Returns a sessionmaker instance for a given sync engine."""
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_async_session_factory(engine):
    """Returns an async_sessionmaker instance for a given async engine."""
    return async_sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

# Shared Base class for all microservice models
Base = declarative_base()

def get_db_session(session_local):
    """Standardized dependency for sync FastAPI services."""
    db = session_local()
    try:
        yield db
    finally:
        db.close()

async def get_async_db_session(async_session_local):
    """Standardized dependency for async FastAPI services."""
    async with async_session_local() as session:
        yield session
