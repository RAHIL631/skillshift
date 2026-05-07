"""
Certificate issuance orchestration service.
Handles cert number generation, verification URL construction, and DB persistence.
"""
import os
import uuid
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models import Certificate, CertificateTemplate

VERIFICATION_BASE_URL = os.getenv("VERIFICATION_BASE_URL", "https://reskilling-os.com/verify")


async def _next_cert_number(db: AsyncSession) -> str:
    """Generate sequential human-readable cert number: RSK-YYYY-NNNNN."""
    year = datetime.utcnow().year
    stmt = select(func.count(Certificate.id))
    result = await db.execute(stmt)
    count = result.scalar() or 0
    return f"RSK-{year}-{str(count + 1).zfill(5)}"


async def issue_certificate(
    db: AsyncSession,
    user_id: str,
    user_name: str,
    user_email: str,
    template_id: str,
    assessment_score: float,
    learning_path_id: str | None = None,
) -> Certificate:
    """
    Create and persist a new Certificate record.
    Returns the fully populated Certificate ORM object.
    """
    # Fetch template
    tmpl_stmt = select(CertificateTemplate).where(CertificateTemplate.id == template_id)
    tmpl = (await db.execute(tmpl_stmt)).scalars().first()
    if not tmpl:
        raise ValueError(f"Template {template_id} not found")

    if assessment_score < tmpl.required_score:
        raise ValueError(
            f"Score {assessment_score} is below required {tmpl.required_score} for template '{tmpl.name}'"
        )

    cert_id = uuid.uuid4()
    cert_number = await _next_cert_number(db)
    verification_url = f"{VERIFICATION_BASE_URL}/{cert_id}"
    qr_code_data = verification_url

    expires_at = None
    if tmpl.validity_months:
        expires_at = datetime.utcnow() + timedelta(days=tmpl.validity_months * 30)

    cert = Certificate(
        id=cert_id,
        user_id=uuid.UUID(user_id),
        user_name=user_name,
        user_email=user_email,
        template_id=uuid.UUID(template_id),
        certificate_number=cert_number,
        skill_domains=tmpl.skill_domains_covered,
        assessment_score=assessment_score,
        learning_path_id=uuid.UUID(learning_path_id) if learning_path_id else None,
        verification_url=verification_url,
        qr_code_data=qr_code_data,
        expires_at=expires_at,
    )

    db.add(cert)
    await db.commit()
    await db.refresh(cert)
    return cert
