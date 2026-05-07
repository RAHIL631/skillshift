"""
Pytest configuration and fixtures for the Auth Service.
"""
import os
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from passlib.context import CryptContext

# Set environment variables for testing BEFORE importing the app
os.environ["ENVIRONMENT"] = "testing"
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["REDIS_URL"] = "redis://localhost:6379/1"  # Use DB 1 for tests
os.environ["JWT_SECRET_KEY"] = "super_secret_test_key_for_pytest_only_secure!"
os.environ["EMAIL_BACKEND"] = "devnull"

# Import app and DB components after env vars are set
from main import app
from app.db.database import Base, get_db
from app.models import User, UserRole

# ─── Database Setup ──────────────────────────────────────────────────────────

test_engine = create_async_engine(os.environ["DATABASE_URL"], echo=False)
TestSessionLocal = sessionmaker(
    bind=test_engine, class_=AsyncSession, expire_on_commit=False
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=4) # fast rounds for testing

async def override_get_db():
    async with TestSessionLocal() as session:
        yield session

app.dependency_overrides[get_db] = override_get_db

@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_test_db():
    """Create test tables before test session and drop them after."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture(autouse=True)
async def clear_data():
    """Clear all data from tables before each test."""
    async with test_engine.begin() as conn:
        for table in reversed(Base.metadata.sorted_tables):
            await conn.execute(table.delete())
    yield


# ─── Redis Setup ─────────────────────────────────────────────────────────────

@pytest_asyncio.fixture(autouse=True)
async def clear_redis():
    """Clear test Redis DB before each test and mock redis connections."""
    import fakeredis.aioredis as fake_aioredis
    from unittest.mock import patch
    
    fake_client = fake_aioredis.FakeRedis()
    
    with patch("redis.asyncio.from_url", return_value=fake_client):
        await fake_client.flushdb()
        yield
        await fake_client.aclose()

# ─── API Client Fixture ──────────────────────────────────────────────────────

@pytest_asyncio.fixture
async def client() -> AsyncClient:
    """Async httpx client for testing FastAPI endpoints."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac

# ─── User Fixtures ───────────────────────────────────────────────────────────

@pytest_asyncio.fixture
async def db_session() -> AsyncSession:
    """Fixture to provide a DB session for setting up test data."""
    async with TestSessionLocal() as session:
        yield session

@pytest_asyncio.fixture
async def worker_user(db_session: AsyncSession) -> User:
    """Creates a verified worker user in the test DB."""
    user = User(
        email="worker@example.com",
        hashed_password=pwd_context.hash("Password123!"),
        full_name="Test Worker",
        role=UserRole.worker,
        is_active=True,
        is_verified=True,
    )
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user

@pytest_asyncio.fixture
async def unverified_worker_user(db_session: AsyncSession) -> User:
    """Creates an unverified worker user in the test DB."""
    user = User(
        email="unverified@example.com",
        hashed_password=pwd_context.hash("Password123!"),
        full_name="Unverified Worker",
        role=UserRole.worker,
        is_active=True,
        is_verified=False,
    )
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user

@pytest_asyncio.fixture
async def employer_user(db_session: AsyncSession) -> User:
    """Creates a verified employer user in the test DB."""
    user = User(
        email="employer@example.com",
        hashed_password=pwd_context.hash("Password123!"),
        full_name="Test Employer",
        role=UserRole.employer,
        is_active=True,
        is_verified=True,
    )
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user
