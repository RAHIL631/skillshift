"""
Business logic for user authentication, password hashing, and profile management.
"""
from datetime import datetime, timezone
from typing import Optional

from passlib.context import CryptContext
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import User, UserRole

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """Create a bcrypt hash of the plain-text password."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check if the provided password matches the stored bcrypt hash."""
    return pwd_context.verify(plain_password, hashed_password)


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    """Retrieve a user record by email."""
    result = await db.execute(select(User).where(User.email == email))
    return result.scalars().first()


async def create_user(
    db: AsyncSession, 
    email: str, 
    password: Optional[str], 
    full_name: str,
    role: UserRole = UserRole.worker,
    is_verified: bool = False
) -> User:
    """
    Register a new user in the platform.
    
    Hash the password if provided (OAuth users may not have one initially).
    """
    hashed = hash_password(password) if password else None
    user = User(
        email=email,
        hashed_password=hashed,
        full_name=full_name,
        role=role,
        is_verified=is_verified
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def update_last_login(db: AsyncSession, user: User) -> None:
    """Update the user's last login timestamp."""
    user.last_login = datetime.now(tz=timezone.utc)
    await db.commit()
