from fastapi import FastAPI
from shared.security.middleware import SecurityMiddleware
from shared.observability.metrics import metrics_middleware, metrics_endpoint
from shared.observability.logger import setup_logging, LoggingMiddleware
from shared.observability.tracing import setup_tracing
from app.routes import paths
import os

service_name = "path-generator"
logger = setup_logging(service_name)
app = FastAPI(title="Reskilling Path Generator")

@app.on_event("startup")
async def startup_event():
    setup_tracing(app, service_name)
    logger.info("Path Generator Service starting up with full observability.")

app.add_middleware(LoggingMiddleware, service_name=service_name)
app.add_middleware(SecurityMiddleware)
app.middleware("http")(metrics_middleware(service_name))

app.include_router(paths.router)

@app.get("/metrics")
async def metrics():
    return metrics_endpoint()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": service_name}
