"""
SQLAlchemy async models for the JWT Auth service.
"""
import uuid
from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.db.database import Base


class UserRole(str, PyEnum):
    worker = "worker"
    employer = "employer"
    admin = "admin"


class User(Base):
    """
    Persisted user account for the Reskilling OS platform.

    Supports local (email/password) and social (LinkedIn, GitHub) authentication.
    """

    __tablename__ = "users"

    id: str = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
    )
    email: str = Column(
        String(320),
        unique=True,
        index=True,
        nullable=False,
    )
    hashed_password: str = Column(
        String(256),
        nullable=True,  # nullable for pure OAuth users
    )
    full_name: str = Column(String(200), nullable=False)
    role: UserRole = Column(
        Enum(UserRole, name="userrole"),
        nullable=False,
        default=UserRole.worker,
    )
    is_active: bool = Column(Boolean, default=True, nullable=False)
    is_verified: bool = Column(Boolean, default=False, nullable=False)

    # Social OAuth identifiers
    linkedin_id: str = Column(String(128), unique=True, nullable=True, index=True)
    github_id: str = Column(String(128), unique=True, nullable=True, index=True)

    # Timestamps
    created_at: datetime = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: datetime = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    last_login: datetime = Column(DateTime(timezone=True), nullable=True)

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} role={self.role}>"


class Organization(Base):
    """
    Enterprise organization for managing multiple users and team-based billing.
    """
    __tablename__ = "organizations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    plan_id = Column(String(50), default="free")
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Subscription(Base):
    """
    Billing subscription state for a user or organization.
    """
    __tablename__ = "subscriptions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), index=True, nullable=True)
    org_id = Column(UUID(as_uuid=True), index=True, nullable=True)
    stripe_subscription_id = Column(String(255), unique=True)
    plan = Column(String(50), nullable=False)
    status = Column(String(50), nullable=False) # active, trialing, past_due, canceled
    current_period_end = Column(DateTime(timezone=True))
