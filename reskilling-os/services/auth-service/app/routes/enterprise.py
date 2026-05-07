from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, Organization
import uuid

router = APIRouter(prefix="/enterprise", tags=["enterprise"])

@router.post("/create-org")
async def create_org(name: str, admin_user_id: str, db: Session = Depends(get_db)):
    org = Organization(id=uuid.uuid4(), name=name, plan_id='enterprise')
    db.add(org)
    
    # Link admin user
    user = db.query(User).filter(User.id == admin_user_id).first()
    if user:
        user.org_id = org.id
    
    db.commit()
    return org

@router.post("/invite-member")
async def invite_member(org_id: str, email: str, db: Session = Depends(get_db)):
    # In real app, send email invite. For now, just link if user exists
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return {"message": f"Invite sent to {email}"}
    
    user.org_id = org_id
    db.commit()
    return {"message": f"User {email} added to organization"}

@router.get("/members")
async def list_members(org_id: str, db: Session = Depends(get_db)):
    members = db.query(User).filter(User.org_id == org_id).all()
    return members

@router.get("/usage-report")
async def get_usage_report(org_id: str, db: Session = Depends(get_db)):
    # Aggregate usage from users in org
    members = db.query(User).filter(User.org_id == org_id).all()
    report = []
    for member in members:
        report.append({
            "email": member.email,
            "assessments": 5, # Placeholder for actual usage tracking logic
            "paths": 2
        })
    return report
