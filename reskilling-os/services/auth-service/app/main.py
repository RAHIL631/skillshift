from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from shared.security.middleware import SecurityMiddleware
from shared.security.validation import validate_startup_secrets
from shared.security.audit_logger import audit_logger
from shared.observability.metrics import metrics_middleware, metrics_endpoint
from shared.observability.logger import setup_logging, LoggingMiddleware
from shared.observability.tracing import setup_tracing
from shared.supabase.auth import get_current_user
from app.routes import auth_proxy, billing, enterprise
import os

service_name = "auth-service"
logger = setup_logging(service_name)
app = FastAPI(title="Reskilling Auth Service (Supabase Powered)")

# 1. Startup Validation
REQUIRED_SECRETS = [
    "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "DATABASE_URL",
    "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"
]

@app.on_event("startup")
async def startup_event():
    validate_startup_secrets(REQUIRED_SECRETS)
    setup_tracing(app, service_name)
    logger.info("Auth Service starting up with Supabase integration.")

# 2. Observability & Security Middleware
app.add_middleware(LoggingMiddleware, service_name=service_name)
app.add_middleware(SecurityMiddleware)
app.middleware("http")(metrics_middleware(service_name))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.reskilling-os.com", "https://admin.reskilling-os.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
)

# 3. Routes
# auth_proxy will now bridge to Supabase Auth if needed, or we direct frontend to Supabase
app.include_router(auth_proxy.router) 
app.include_router(billing.router)
app.include_router(enterprise.router)

@app.get("/metrics")
async def metrics():
    return metrics_endpoint()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": service_name, "auth_provider": "supabase"}

@app.get("/me")
async def get_me(user = Depends(get_current_user)):
    return user
