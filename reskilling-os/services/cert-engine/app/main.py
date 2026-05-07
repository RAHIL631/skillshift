import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.database import engine, Base
from app.routes import certificates
from app.consumers.step_consumer import consume_step_events

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup database schema
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    # Start Kafka Consumer for auto-issuance
    consumer_task = asyncio.create_task(consume_step_events())
    
    yield
    
    # Teardown
    consumer_task.cancel()
    await engine.dispose()

app = FastAPI(
    title="Certification Engine Service",
    description="Generates, stores, and publicly verifies professional PDF certificates with QR codes for the Reskilling Platform.",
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
    return {"status": "healthy", "service": "cert-engine"}

# Router inclusion
app.include_router(certificates.router, prefix="/api/v1/certificates", tags=["Certificates (Auth)"])
app.include_router(certificates.public_router, prefix="/api/v1", tags=["Public Verification"])
