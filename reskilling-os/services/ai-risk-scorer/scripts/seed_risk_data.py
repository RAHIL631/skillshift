import asyncio
import json
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

from app.db.database import DATABASE_URL, Base
from app.models import RoleRiskProfile
from app.services.risk_calculator import AIRiskCalculator

engine = create_async_engine(DATABASE_URL, echo=True)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# 50 Seed Roles with varying parameters to hit target realistic scores
ROLES_DATA_RAW = [
    # Extremely High Risk (>85)
    {"role_name": "Data Entry Clerk", "ai_exposure": 95, "trend": -40, "phys": 5, "soc": 5, "crea": 5},
    {"role_name": "Bank Teller", "ai_exposure": 90, "trend": -35, "phys": 10, "soc": 20, "crea": 5},
    {"role_name": "Travel Agent", "ai_exposure": 85, "trend": -40, "phys": 5, "soc": 40, "crea": 10},
    {"role_name": "Telemarketer", "ai_exposure": 95, "trend": -30, "phys": 5, "soc": 30, "crea": 10},
    {"role_name": "Bookkeeper", "ai_exposure": 90, "trend": -20, "phys": 5, "soc": 15, "crea": 10},
    {"role_name": "Library Assistant", "ai_exposure": 85, "trend": -25, "phys": 20, "soc": 30, "crea": 10},
    {"role_name": "Payroll Clerk", "ai_exposure": 90, "trend": -25, "phys": 5, "soc": 10, "crea": 5},
    {"role_name": "Insurance Underwriter", "ai_exposure": 85, "trend": -15, "phys": 5, "soc": 20, "crea": 15},
    
    # High Risk (70-84)
    {"role_name": "Customer Service Rep", "ai_exposure": 75, "trend": -10, "phys": 10, "soc": 40, "crea": 15},
    {"role_name": "Medical Coder", "ai_exposure": 85, "trend": -5, "phys": 5, "soc": 10, "crea": 10},
    {"role_name": "Accountant", "ai_exposure": 75, "trend": 0, "phys": 5, "soc": 25, "crea": 30},
    {"role_name": "Paralegal", "ai_exposure": 80, "trend": -5, "phys": 5, "soc": 30, "crea": 25},
    {"role_name": "Fast Food Worker", "ai_exposure": 50, "trend": 0, "phys": 80, "soc": 30, "crea": 10},
    {"role_name": "Translator", "ai_exposure": 90, "trend": -10, "phys": 5, "soc": 20, "crea": 40},
    {"role_name": "Technical Writer", "ai_exposure": 70, "trend": 0, "phys": 5, "soc": 20, "crea": 40},
    {"role_name": "Tax Preparer", "ai_exposure": 80, "trend": -15, "phys": 5, "soc": 25, "crea": 15},
    
    # Medium Risk (50-69)
    {"role_name": "Market Researcher", "ai_exposure": 65, "trend": 5, "phys": 5, "soc": 35, "crea": 50},
    {"role_name": "Truck Driver", "ai_exposure": 45, "trend": -10, "phys": 60, "soc": 10, "crea": 10},
    {"role_name": "Financial Analyst", "ai_exposure": 65, "trend": 10, "phys": 5, "soc": 40, "crea": 35},
    {"role_name": "Radiologist", "ai_exposure": 70, "trend": 5, "phys": 30, "soc": 40, "crea": 30},
    {"role_name": "Copywriter", "ai_exposure": 65, "trend": -5, "phys": 5, "soc": 20, "crea": 65},
    {"role_name": "Recruiter", "ai_exposure": 60, "trend": 0, "phys": 5, "soc": 75, "crea": 20},
    {"role_name": "HR Generalist", "ai_exposure": 55, "trend": 5, "phys": 10, "soc": 65, "crea": 25},
    {"role_name": "Journalist", "ai_exposure": 55, "trend": -15, "phys": 15, "soc": 60, "crea": 70},
    {"role_name": "Real Estate Agent", "ai_exposure": 40, "trend": 0, "phys": 30, "soc": 85, "crea": 20},
    {"role_name": "Pharmacist", "ai_exposure": 35, "trend": 0, "phys": 40, "soc": 60, "crea": 20},
    {"role_name": "Photographer", "ai_exposure": 30, "trend": 0, "phys": 60, "soc": 40, "crea": 85},
    {"role_name": "Retail Cashier", "ai_exposure": 50, "trend": -20, "phys": 60, "soc": 50, "crea": 5},
    
    # Low Risk (30-49)
    {"role_name": "Sales Rep", "ai_exposure": 45, "trend": 0, "phys": 30, "soc": 85, "crea": 40},
    {"role_name": "Graphic Designer", "ai_exposure": 60, "trend": 10, "phys": 10, "soc": 30, "crea": 85},
    {"role_name": "Supply Chain Manager", "ai_exposure": 55, "trend": 15, "phys": 20, "soc": 55, "crea": 45},
    {"role_name": "Lawyer", "ai_exposure": 50, "trend": 5, "phys": 10, "soc": 80, "crea": 60},
    {"role_name": "Software Developer", "ai_exposure": 65, "trend": 25, "phys": 10, "soc": 40, "crea": 80},
    {"role_name": "UX Designer", "ai_exposure": 55, "trend": 20, "phys": 10, "soc": 60, "crea": 80},
    {"role_name": "Project Manager", "ai_exposure": 45, "trend": 15, "phys": 10, "soc": 80, "crea": 50},
    {"role_name": "Civil Engineer", "ai_exposure": 30, "trend": 10, "phys": 50, "soc": 50, "crea": 60},
    {"role_name": "Dentist", "ai_exposure": 10, "trend": 5, "phys": 85, "soc": 60, "crea": 30},
    {"role_name": "Architect", "ai_exposure": 40, "trend": 5, "phys": 30, "soc": 50, "crea": 85},
    {"role_name": "Marketing Manager", "ai_exposure": 50, "trend": 15, "phys": 15, "soc": 70, "crea": 70},
    {"role_name": "Event Planner", "ai_exposure": 30, "trend": -5, "phys": 60, "soc": 85, "crea": 65},
    
    # Very Low Risk (<30)
    {"role_name": "Data Scientist", "ai_exposure": 60, "trend": 40, "phys": 10, "soc": 35, "crea": 85},
    {"role_name": "Teacher", "ai_exposure": 30, "trend": 5, "phys": 50, "soc": 95, "crea": 70},
    {"role_name": "Nurse", "ai_exposure": 15, "trend": 20, "phys": 75, "soc": 90, "crea": 40},
    {"role_name": "Surgeon", "ai_exposure": 20, "trend": 10, "phys": 90, "soc": 70, "crea": 50},
    {"role_name": "Plumber", "ai_exposure": 5, "trend": 10, "phys": 95, "soc": 40, "crea": 35},
    {"role_name": "Electrician", "ai_exposure": 5, "trend": 15, "phys": 90, "soc": 30, "crea": 40},
    {"role_name": "Chef", "ai_exposure": 10, "trend": 5, "phys": 85, "soc": 50, "crea": 80},
    {"role_name": "Therapist", "ai_exposure": 15, "trend": 25, "phys": 20, "soc": 95, "crea": 45},
    {"role_name": "CEO", "ai_exposure": 35, "trend": 5, "phys": 20, "soc": 95, "crea": 85},
    {"role_name": "Hairdresser", "ai_exposure": 5, "trend": 0, "phys": 85, "soc": 85, "crea": 65},
    
    # 20 Additions to reach exactly 50 total roles
    {"role_name": "Janitor", "ai_exposure": 5, "trend": 5, "phys": 95, "soc": 10, "crea": 5},
    {"role_name": "Construction Worker", "ai_exposure": 10, "trend": 10, "phys": 95, "soc": 20, "crea": 15},
    {"role_name": "Fitness Trainer", "ai_exposure": 20, "trend": 15, "phys": 90, "soc": 85, "crea": 30},
    {"role_name": "Musician", "ai_exposure": 40, "trend": 0, "phys": 40, "soc": 60, "crea": 95},
    {"role_name": "Actor", "ai_exposure": 35, "trend": -5, "phys": 50, "soc": 85, "crea": 90},
    {"role_name": "Veterinarian", "ai_exposure": 25, "trend": 10, "phys": 70, "soc": 60, "crea": 40},
    {"role_name": "Social Worker", "ai_exposure": 20, "trend": 15, "phys": 20, "soc": 95, "crea": 45},
    {"role_name": "Police Officer", "ai_exposure": 25, "trend": 5, "phys": 85, "soc": 80, "crea": 30},
    {"role_name": "Firefighter", "ai_exposure": 10, "trend": 5, "phys": 95, "soc": 70, "crea": 30},
    {"role_name": "Dentist Assistant", "ai_exposure": 20, "trend": 10, "phys": 80, "soc": 60, "crea": 20},
    {"role_name": "Mechanic", "ai_exposure": 20, "trend": 5, "phys": 90, "soc": 30, "crea": 40},
    {"role_name": "Carpenter", "ai_exposure": 15, "trend": 10, "phys": 90, "soc": 20, "crea": 50},
    {"role_name": "Welder", "ai_exposure": 25, "trend": 5, "phys": 90, "soc": 10, "crea": 30},
    {"role_name": "Massage Therapist", "ai_exposure": 5, "trend": 10, "phys": 85, "soc": 70, "crea": 30},
    {"role_name": "Interior Designer", "ai_exposure": 50, "trend": 5, "phys": 30, "soc": 60, "crea": 90},
    {"role_name": "Fashion Designer", "ai_exposure": 50, "trend": 0, "phys": 20, "soc": 50, "crea": 95},
    {"role_name": "Film Director", "ai_exposure": 30, "trend": 0, "phys": 40, "soc": 80, "crea": 95},
    {"role_name": "Choreographer", "ai_exposure": 20, "trend": 0, "phys": 95, "soc": 60, "crea": 95},
    {"role_name": "Geologist", "ai_exposure": 40, "trend": 5, "phys": 60, "soc": 30, "crea": 50},
    {"role_name": "Pilot", "ai_exposure": 45, "trend": 5, "phys": 50, "soc": 40, "crea": 40}
]


def map_raw_to_calc_input(raw: dict) -> dict:
    """Transforms shorthand raw data into the format the calculator expects."""
    # Fake tasks based on AI exposure
    tasks = [
        {"task": "Primary responsibilities", "automation_risk": raw["ai_exposure"] / 100.0},
        {"task": "Secondary reporting", "automation_risk": min(1.0, (raw["ai_exposure"] + 10) / 100.0)},
        {"task": "Human coordination", "automation_risk": 0.2}
    ]
    
    return {
        "role_name": raw["role_name"],
        "tasks": tasks,
        "ai_exposure_score": raw["ai_exposure"],
        "job_posting_trend": raw["trend"],
        "physical_demand_score": raw["phys"],
        "social_demand_score": raw["soc"],
        "creativity_demand_score": raw["crea"],
        "safe_skills": ["Empathy", "Strategic Thinking", "Physical Dexterity"],
        "at_risk_skills": ["Data Entry", "Basic Analysis", "Scheduling"] if raw["ai_exposure"] > 50 else []
    }

async def run_seed():
    async with engine.begin() as conn:
        print("Creating schemas...")
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
        
    async with AsyncSessionLocal() as session:
        print("Seeding AI Risk Data...")
        profiles = []
        for raw in ROLES_DATA_RAW:
            input_data = map_raw_to_calc_input(raw)
            # Use calculator to get accurate displacement score
            profile = AIRiskCalculator.calculate_displacement_risk(input_data)
            profiles.append(profile)
            session.add(profile)
            
        await session.commit()
        
        # Print a few to satisfy user expectations about scores
        print(f"Seed complete. Inserted {len(profiles)} roles.")
        print("Sample Calculated Scores:")
        for p in profiles[:5] + profiles[-5:]:
            print(f"- {p.role_name}: {p.displacement_risk_score} ({p.risk_level})")
        
if __name__ == "__main__":
    asyncio.run(run_seed())
