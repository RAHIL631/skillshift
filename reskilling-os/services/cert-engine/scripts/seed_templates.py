import asyncio
import uuid
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

from app.db.database import DATABASE_URL, Base
from app.models import CertificateTemplate

engine = create_async_engine(DATABASE_URL, echo=True)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def seed_templates():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
        
    templates = [
        {
            "id": uuid.uuid4(),
            "name": "Python Developer Certified",
            "skill_domains_covered": ["Python Programming", "Backend Development"],
            "required_score": 75.0,
            "validity_months": None, # Never expires
            "design_config": {"primary_color": "#1B2A4A", "accent_color": "#C9A84C", "layout": "landscape"},
            "issuing_authority": "Reskilling OS Platform"
        },
        {
            "id": uuid.uuid4(),
            "name": "Data Analyst Professional",
            "skill_domains_covered": ["Data Analysis", "SQL", "Data Visualization"],
            "required_score": 80.0,
            "validity_months": 36, # Expires in 3 years
            "design_config": {"primary_color": "#1B2A4A", "accent_color": "#C9A84C", "layout": "landscape"},
            "issuing_authority": "Reskilling OS Platform"
        },
        {
            "id": uuid.uuid4(),
            "name": "Cloud Associate (AWS/Azure)",
            "skill_domains_covered": ["Cloud Architecture", "DevOps"],
            "required_score": 85.0,
            "validity_months": 24, # Expires in 2 years
            "design_config": {"primary_color": "#1B2A4A", "accent_color": "#C9A84C", "layout": "landscape"},
            "issuing_authority": "Reskilling OS Platform"
        },
        {
            "id": uuid.uuid4(),
            "name": "Frontend Web Specialist",
            "skill_domains_covered": ["React/Frontend", "CSS Frameworks", "JavaScript"],
            "required_score": 70.0,
            "validity_months": None,
            "design_config": {"primary_color": "#1B2A4A", "accent_color": "#C9A84C", "layout": "landscape"},
            "issuing_authority": "Reskilling OS Platform"
        },
        {
            "id": uuid.uuid4(),
            "name": "Cybersecurity Fundamentals",
            "skill_domains_covered": ["Cybersecurity", "Network Basics"],
            "required_score": 85.0,
            "validity_months": 36,
            "design_config": {"primary_color": "#1B2A4A", "accent_color": "#C9A84C", "layout": "landscape"},
            "issuing_authority": "Reskilling OS Platform"
        }
    ]
    
    async with AsyncSessionLocal() as session:
        for t in templates:
            tmpl = CertificateTemplate(**t)
            session.add(tmpl)
        await session.commit()
        
    print(f"Seeded {len(templates)} master certificate templates.")

if __name__ == "__main__":
    asyncio.run(seed_templates())
