import uuid
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from datetime import datetime

from app.db.database import get_db
from app.models import Certificate, CertificateTemplate, CertificateShare
from app.services.auth_client import get_current_user
from app.services.cert_issuer import issue_certificate
from app.services.pdf_generator import generate_certificate_pdf
from app.services.kafka_producer import publish_certificate_issued

router = APIRouter()


@router.post("/issue")
async def api_issue_certificate(
    payload: Dict[str, Any],
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    # In a real microservices architecture, this endpoint would likely check 
    # for a machine-to-machine JWT scope (e.g. "service:issue_cert")
    current_user: dict = Depends(get_current_user)
):
    """(Internal/Admin) Manually issue a certificate."""
    try:
        cert = await issue_certificate(
            db=db,
            user_id=payload.get("user_id"),
            user_name=payload.get("user_name"),
            user_email=payload.get("user_email", ""),
            template_id=payload.get("template_id"),
            assessment_score=payload.get("assessment_score", 100.0),
            learning_path_id=payload.get("learning_path_id")
        )
        
        background_tasks.add_task(
             publish_certificate_issued,
             str(cert.user_id),
             str(cert.id),
             cert.certificate_number,
             cert.skill_domains
        )
        
        return {"message": "Certificate issued", "certificate_id": str(cert.id)}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/my")
async def get_my_certificates(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """List certificates earned by the current user."""
    user_id = uuid.UUID(current_user.get("id"))
    stmt = (
         select(Certificate, CertificateTemplate)
         .join(CertificateTemplate, Certificate.template_id == CertificateTemplate.id)
         .where(Certificate.user_id == user_id)
         .where(Certificate.revoked_at == None)
         .order_by(desc(Certificate.issued_at))
    )
    res = await db.execute(stmt)
    
    results = []
    for cert, tmpl in res.all():
         results.append({
             "id": str(cert.id),
             "certificate_number": cert.certificate_number,
             "name": tmpl.name,
             "skill_domains": cert.skill_domains,
             "issued_at": cert.issued_at,
             "expires_at": cert.expires_at,
             "assessment_score": cert.assessment_score,
             "verification_url": cert.verification_url
         })
    return results


@router.get("/{id}")
async def get_certificate_detail(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get details of a specific certificate."""
    user_id = uuid.UUID(current_user.get("id"))
    stmt = (
        select(Certificate, CertificateTemplate)
        .join(CertificateTemplate, Certificate.template_id == CertificateTemplate.id)
        .where(Certificate.id == id, Certificate.user_id == user_id)
    )
    res = await db.execute(stmt)
    row = res.first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found")
        
    cert, tmpl = row
    return {
        "id": str(cert.id),
        "certificate_number": cert.certificate_number,
        "template_name": tmpl.name,
        "recipient_name": cert.user_name,
        "skill_domains": cert.skill_domains,
        "issued_at": cert.issued_at,
        "expires_at": cert.expires_at,
        "assessment_score": cert.assessment_score,
        "verification_url": cert.verification_url,
        "revoked_at": cert.revoked_at,
        "issuing_authority": tmpl.issuing_authority
    }


@router.get("/{id}/download")
async def download_certificate_pdf(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Generate and download PDF payload on the fly."""
    user_id = uuid.UUID(current_user.get("id"))
    stmt = (
        select(Certificate, CertificateTemplate)
        .join(CertificateTemplate, Certificate.template_id == CertificateTemplate.id)
        .where(Certificate.id == id, Certificate.user_id == user_id)
    )
    res = await db.execute(stmt)
    row = res.first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found")
        
    cert, tmpl = row
    if cert.revoked_at:
         raise HTTPException(status_code=400, detail="Cannot download a revoked certificate")
         
    # Generate PDF
    pdf_bytes = generate_certificate_pdf(
        certificate_number=cert.certificate_number,
        recipient_name=cert.user_name,
        skill_domains=cert.skill_domains,
        assessment_score=cert.assessment_score,
        issued_at_str=cert.issued_at.strftime("%B %d, %Y"),
        expires_at_str=cert.expires_at.strftime("%B %d, %Y") if cert.expires_at else None,
        verification_url=cert.verification_url,
        issuing_authority=tmpl.issuing_authority
    )
    
    cert.download_count += 1
    await db.commit()
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="Certificate_{cert.certificate_number}.pdf"'}
    )


@router.get("/{id}/share/linkedin")
async def share_to_linkedin(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Generate LinkedIn 'Add to Profile' URL.
    Format: https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME...
    """
    user_id = uuid.UUID(current_user.get("id"))
    stmt = (
        select(Certificate, CertificateTemplate)
        .join(CertificateTemplate, Certificate.template_id == CertificateTemplate.id)
        .where(Certificate.id == id, Certificate.user_id == user_id)
    )
    row = (await db.execute(stmt)).first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found")
        
    cert, tmpl = row
    
    # Track share
    share = CertificateShare(
        certificate_id=cert.id, platform="linkedin", shared_by_user_id=user_id
    )
    db.add(share)
    await db.commit()
    
    # Construct LinkedIn URL
    import urllib.parse
    base = "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME"
    params = {
        "name": tmpl.name,
        "organizationName": tmpl.issuing_authority,
        "issueYear": cert.issued_at.year,
        "issueMonth": cert.issued_at.month,
        "certUrl": cert.verification_url,
        "certId": cert.certificate_number
    }
    linkedin_url = f"{base}&{urllib.parse.urlencode(params)}"
    
    return {"linkedin_url": linkedin_url}


@router.post("/{id}/revoke")
async def revoke_certificate(
    id: uuid.UUID,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Admin function: Revoke a certificate."""
    # Auth verification logic to ensure user is admin goes here...
    
    stmt = select(Certificate).where(Certificate.id == id)
    cert = (await db.execute(stmt)).scalars().first()
    
    if not cert:
         raise HTTPException(status_code=404, detail="Certificate not found")
         
    cert.revoked_at = datetime.utcnow()
    cert.revocation_reason = payload.get("reason", "Revoked by administration")
    
    await db.commit()
    return {"message": "Certificate successfully revoked"}


# -------------------------------------------------------------------
# PUBLIC ENDPOINTS (No Auth Required)
# -------------------------------------------------------------------

# Using a separate router object for public routes to bypass auth dependencies if they were applied globally
public_router = APIRouter()

@public_router.get("/verify/{certificate_id}")
async def verify_certificate(
    certificate_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    """
    PUBLIC verification endpoint.
    Employers scan the QR code which dumps them here to check authenticity.
    """
    stmt = (
        select(Certificate, CertificateTemplate)
        .join(CertificateTemplate, Certificate.template_id == CertificateTemplate.id)
        .where(Certificate.id == certificate_id)
    )
    row = (await db.execute(stmt)).first()
    
    if not row:
        raise HTTPException(status_code=404, detail="Invalid certificate token.")
        
    cert, tmpl = row
    
    cert.verification_count += 1
    await db.commit()
    
    status_label = "active"
    if cert.revoked_at:
        status_label = "revoked"
    elif cert.expires_at and cert.expires_at < datetime.utcnow():
        status_label = "expired"
        
    return {
        "valid": status_label == "active",
        "status": status_label,
        "certificate_number": cert.certificate_number,
        "holder_name": cert.user_name,
        "template_name": tmpl.name,
        "issuing_authority": tmpl.issuing_authority,
        "skill_domains": cert.skill_domains,
        "issued_at": cert.issued_at,
        "expires_at": cert.expires_at
    }
