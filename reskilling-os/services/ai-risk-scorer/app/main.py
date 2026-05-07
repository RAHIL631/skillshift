import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.database import engine, Base
from app.routes import risk # imported
from app.consumers.assessment_consumer import consume_assessments

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup database schema
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    # Start Kafka Consumer as background task
    consumer_task = asyncio.create_task(consume_assessments())
    
    yield
    
    # Teardown
    consumer_task.cancel()
    await engine.dispose()

app = FastAPI(
    title="AI Displacement Risk Scorer",
    description="Microservice evaluating automation vulnerability for roles and individual users.",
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
    return {"status": "healthy", "service": "ai-risk-scorer"}

# Router inclusion
app.include_router(risk.router, prefix="/risk", tags=["Risk Analysis"])
