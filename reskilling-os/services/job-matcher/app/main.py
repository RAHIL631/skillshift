import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.database import engine, Base
from app.db.elasticsearch_client import setup_elasticsearch
from app.routes import worker, employer
from app.consumers.path_consumer import consume_path_events

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup database schema
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    # Setup ES indexes
    await setup_elasticsearch()
        
    # Start Kafka Consumer
    consumer_task = asyncio.create_task(consume_path_events())
    
    yield
    
    # Teardown
    consumer_task.cancel()
    await engine.dispose()

app = FastAPI(
    title="Job Matcher Service",
    description="Microservice connecting reskilled talent with employer job openings using AI-free deterministic skill scoring.",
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
    return {"status": "healthy", "service": "job-matcher"}

# Router inclusion
app.include_router(worker.router, prefix="/worker/jobs", tags=["Worker APIs"])
app.include_router(employer.router, prefix="/employer/jobs", tags=["Employer APIs"])
