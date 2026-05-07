import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.clickhouse import init_clickhouse, close_ch_client
from app.consumers.universal_consumer import consume_all_events
from app.services.realtime import update_rolling_metrics_loop
from app.routes import worker, employer, admin, gov

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup ClickHouse Database and base MergeTrees
    try:
        await init_clickhouse()
    except Exception as e:
        print(f"Failed to init ClickHouse: {e}")
        
    # Start Universal Kafka Consumer (listening to ALL platform topics)
    consumer_task = asyncio.create_task(consume_all_events())
    
    # Start Realtime Aggregation Loop (60s)
    realtime_task = asyncio.create_task(update_rolling_metrics_loop())
    
    yield
    
    # Teardown
    consumer_task.cancel()
    realtime_task.cancel()
    await close_ch_client()

app = FastAPI(
    title="Analytics Data Warehouse Service",
    description="High-performance OLAP engine ingesting all platform Kafka events into ClickHouse, served through specialized dashboard APIs.",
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
    return {"status": "healthy", "service": "analytics"}

# Mount specialized dashboard routers
app.include_router(worker.router, prefix="/api/v1/analytics/worker", tags=["Worker Dashboard"])
app.include_router(employer.router, prefix="/api/v1/analytics/employer", tags=["Employer Dashboard"])
app.include_router(admin.router, prefix="/api/v1/analytics/admin", tags=["Platform Admin Dashboard"])
app.include_router(gov.router, prefix="/api/v1/analytics/gov", tags=["Government/Macro Dashboard"])
