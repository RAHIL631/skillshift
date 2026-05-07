import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship

from app.db.database import Base


class CertificateTemplate(Base):
    __tablename__ = "certificate_templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False, unique=True)
    skill_domains_covered = Column(JSONB, default=list)  # e.g. ["Python", "Data Analysis"]
    required_score = Column(Float, default=70.0)  # min assessment score to earn
    validity_months = Column(Integer, nullable=True)  # null = never expires
    design_config = Column(JSONB, default=lambda: {
        "primary_color": "#1B2A4A",
        "accent_color": "#C9A84C",
        "logo_url": "",
        "layout": "landscape"
    })
    issuing_authority = Column(String(200), default="Reskilling OS Platform")

    certificates = relationship("Certificate", back_populates="template")


class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)  # also verification token
    user_id = Column(UUID(as_uuid=True), index=True, nullable=False)
    user_name = Column(String(200), nullable=False)
    user_email = Column(String(300), nullable=True)

    template_id = Column(UUID(as_uuid=True), ForeignKey("certificate_templates.id"), nullable=False)
    certificate_number = Column(String(50), unique=True, nullable=False)  # RSK-2026-00001

    skill_domains = Column(JSONB, default=list)
    assessment_score = Column(Float, nullable=False)
    learning_path_id = Column(UUID(as_uuid=True), nullable=True)

    issued_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    revoked_at = Column(DateTime, nullable=True)
    revocation_reason = Column(Text, nullable=True)

    verification_url = Column(String(500), nullable=False)
    qr_code_data = Column(String(500), nullable=False)
    share_token = Column(String(100), nullable=False, default=lambda: uuid.uuid4().hex[:16])

    download_count = Column(Integer, default=0)
    verification_count = Column(Integer, default=0)

    template = relationship("CertificateTemplate", back_populates="certificates")
    shares = relationship("CertificateShare", back_populates="certificate", cascade="all, delete-orphan")


class CertificateShare(Base):
    __tablename__ = "certificate_shares"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    certificate_id = Column(UUID(as_uuid=True), ForeignKey("certificates.id", ondelete="CASCADE"), nullable=False)
    platform = Column(String(50), nullable=False)  # linkedin / email / link
    shared_by_user_id = Column(UUID(as_uuid=True), nullable=False)
    shared_at = Column(DateTime, default=datetime.utcnow)

    certificate = relationship("Certificate", back_populates="shares")
