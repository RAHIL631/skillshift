"""
Pydantic v2 schemas for the JWT Auth service.

All schemas use strict validation. Passwords are never included in response models.
"""
import re
from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

from app.models import UserRole

# ─────────────────────────────────────────────────────────────
# Validators
# ─────────────────────────────────────────────────────────────

PASSWORD_PATTERN = re.compile(
    r"^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>\/?]).{8,128}$"
)


def validate_password_strength(password: str) -> str:
    """
    Enforce password policy:
    - Minimum 8 characters, maximum 128
    - At least one uppercase letter
    - At least one digit
    - At least one special character
    """
    if not PASSWORD_PATTERN.match(password):
        raise ValueError(
            "Password must be at least 8 characters and contain an uppercase letter, "
            "a digit, and a special character."
        )
    return password


# ─────────────────────────────────────────────────────────────
# User schemas
# ─────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    """Schema for new user registration."""

    email: EmailStr = Field(..., description="Valid email address (becomes username)")
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=200, description="User's display name")
    role: UserRole = Field(default=UserRole.worker, description="Platform role")

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        """Validate password meets complexity requirements."""
        return validate_password_strength(v)

    @field_validator("full_name")
    @classmethod
    def full_name_no_script(cls, v: str) -> str:
        """Reject names containing HTML/script tags."""
        if re.search(r"[<>]", v):
            raise ValueError("Full name contains invalid characters.")
        return v.strip()


class UserLogin(BaseModel):
    """Schema for local email/password login."""

    email: EmailStr = Field(..., description="Registered email address")
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    """Public user profile — never exposes hashed_password."""

    id: UUID
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool
    is_verified: bool
    linkedin_id: Optional[str] = None
    github_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Schema for updating own profile (partial update)."""

    full_name: Optional[str] = Field(None, min_length=2, max_length=200)

    @field_validator("full_name")
    @classmethod
    def no_script(cls, v: Optional[str]) -> Optional[str]:
        if v and re.search(r"[<>]", v):
            raise ValueError("Full name contains invalid characters.")
        return v.strip() if v else v


# ─────────────────────────────────────────────────────────────
# Token schemas
# ─────────────────────────────────────────────────────────────

class TokenResponse(BaseModel):
    """JWT token pair returned after successful authentication."""

    access_token: str = Field(..., description="Short-lived JWT access token (30 min)")
    refresh_token: str = Field(..., description="Long-lived refresh token (30 days)")
    token_type: str = Field(default="bearer")
    expires_in: int = Field(..., description="Access token TTL in seconds")


class RefreshRequest(BaseModel):
    """Body for the /auth/refresh endpoint."""

    refresh_token: str = Field(..., description="Valid, non-blacklisted refresh token")


class TokenBlacklistRequest(BaseModel):
    """Body for the /auth/logout endpoint."""

    refresh_token: Optional[str] = Field(
        None, description="Optionally blacklist the refresh token too"
    )


# ─────────────────────────────────────────────────────────────
# Password schemas
# ─────────────────────────────────────────────────────────────

class ForgotPasswordRequest(BaseModel):
    """Request a password reset email."""

    email: EmailStr


class PasswordResetRequest(BaseModel):
    """Complete a password reset using the emailed token."""

    token: str = Field(..., min_length=32, max_length=512, description="Reset token from email")
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)


class PasswordChangeRequest(BaseModel):
    """Change password while already authenticated."""

    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)

    @model_validator(mode="after")
    def passwords_differ(self) -> "PasswordChangeRequest":
        if self.current_password == self.new_password:
            raise ValueError("New password must differ from the current password.")
        return self


# ─────────────────────────────────────────────────────────────
# Email verification
# ─────────────────────────────────────────────────────────────

class EmailVerifyRequest(BaseModel):
    """Verify email using the one-time token sent to inbox."""

    token: str = Field(..., min_length=32, max_length=512)


# ─────────────────────────────────────────────────────────────
# OAuth schemas
# ─────────────────────────────────────────────────────────────

class LinkedInOAuthCallback(BaseModel):
    """Payload from the LinkedIn OAuth callback."""

    code: str = Field(..., description="Authorization code from LinkedIn")
    state: str = Field(..., description="CSRF state parameter")
    redirect_uri: str = Field(..., description="Must match the registered redirect URI")


# ─────────────────────────────────────────────────────────────
# RFC 7807 Problem Details
# ─────────────────────────────────────────────────────────────

class ProblemDetail(BaseModel):
    """
    RFC 7807 Problem Details response for all 4xx/5xx errors.
    https://datatracker.ietf.org/doc/html/rfc7807
    """

    type: str = Field(
        default="about:blank",
        description="URI identifying the problem type",
    )
    title: str = Field(..., description="Short, human-readable summary")
    status: int = Field(..., description="HTTP status code")
    detail: str = Field(..., description="Human-readable explanation")
    instance: Optional[str] = Field(
        None, description="URI reference for the specific occurrence"
    )
