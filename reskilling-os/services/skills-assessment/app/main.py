from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.database import engine, Base
from app.routes import assessments, skills

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup - normally run migrations here, but for development we can just create all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Teardown
    await engine.dispose()

app = FastAPI(
    title="Skills Assessment Service",
    description="Microservice for handling skills assessments and profiles.",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    """Basic health check endpoint."""
    return {"status": "healthy", "service": "skills-assessment"}

app.include_router(assessments.router, prefix="/assessments", tags=["Assessments"])
app.include_router(skills.router, prefix="/skills", tags=["Skills Profiles"])
