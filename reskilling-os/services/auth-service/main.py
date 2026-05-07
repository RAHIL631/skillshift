"""
FastAPI application entry point for the reskilling-os JWT Auth Service.

Features:
  - Async lifespan: creates DB tables on startup, disposes engine on shutdown
  - CORS configured for local dev and production frontend domains
  - Global RFC 7807 exception handlers
  - Prometheus metrics at /metrics (via prometheus_fastapi_instrumentator)
  - OpenAPI docs at /docs and /redoc
"""
import os
import traceback
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_fastapi_instrumentator import Instrumentator
from sqlalchemy.exc import IntegrityError

from app.db.database import Base, engine
from app.routes.auth import router as auth_router
from app.routes.auth_proxy import router as auth_proxy_router
from app.routes.billing import router as billing_router
from app.routes.enterprise import router as enterprise_router

# ─── Lifespan ────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Application lifespan context manager.

    Startup:  Create all ORM tables (idempotent).
    Shutdown: Gracefully dispose the async connection pool.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


# ─── App factory ─────────────────────────────────────────────────────────────

APP_VERSION = "1.0.0"
ENVIRONMENT = os.environ.get("ENVIRONMENT", "development")

app = FastAPI(
    title="reskilling-os Auth Service",
    description=(
        "JWT authentication microservice for the Workforce Reskilling Platform.\n\n"
        "Provides user registration, email verification, login, token refresh, "
        "logout (token blacklisting), password management, and LinkedIn OAuth."
    ),
    version=APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

_raw_origins = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:3001",
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Request-ID"],
    expose_headers=["X-Request-ID", "Retry-After"],
    max_age=600,
)

# ─── Prometheus metrics ───────────────────────────────────────────────────────

Instrumentator(
    should_group_status_codes=True,
    excluded_handlers=["/health", "/metrics"],
).instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

# ─── Global exception handlers ───────────────────────────────────────────────


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """
    Convert Pydantic validation errors into RFC 7807 Problem Details.

    Returns HTTP 422 with a structured list of field errors.
    """
    errors = [
        {
            "field": ".".join(str(loc) for loc in e["loc"]),
            "message": e["msg"],
            "type": e["type"],
        }
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "type": "https://reskillingos.com/errors/validation-error",
            "title": "Validation Error",
            "status": 422,
            "detail": "One or more input fields failed validation.",
            "errors": errors,
        },
    )


@app.exception_handler(IntegrityError)
async def db_integrity_handler(
    request: Request, exc: IntegrityError
) -> JSONResponse:
    """
    Handle unexpected database IntegrityErrors (e.g., unique constraint races).

    Returns HTTP 409 Conflict in RFC 7807 format.
    """
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "type": "https://reskillingos.com/errors/conflict",
            "title": "Conflict",
            "status": 409,
            "detail": "A resource with the provided data already exists.",
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    """
    Catch-all handler for unexpected server errors.

    In development: returns the stack trace.
    In production: returns a generic 500 to avoid leaking internals.
    """
    if ENVIRONMENT == "development":
        detail = traceback.format_exc()
    else:
        detail = "An unexpected server error occurred. Please try again later."

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "type": "https://reskillingos.com/errors/internal-server-error",
            "title": "Internal Server Error",
            "status": 500,
            "detail": detail,
        },
    )


# ─── Routers ─────────────────────────────────────────────────────────────────

# Standard routes
app.include_router(auth_router, prefix="/api/v1")
app.include_router(auth_proxy_router, prefix="/api/v1")
app.include_router(billing_router, prefix="/api/v1")
app.include_router(enterprise_router, prefix="/api/v1")

# ─── Root & health endpoints ──────────────────────────────────────────────────


@app.get("/", include_in_schema=False)
async def root() -> dict:
    """Redirect hint for the API root."""
    return {
        "service": "reskilling-os auth-service",
        "version": APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }


@app.get(
    "/health",
    tags=["Health"],
    summary="Service health check with DB connectivity ping",
)
async def health_check() -> dict:
    """
    Verify the service and its dependencies are operational.

    Performs an async ping against the PostgreSQL database.
    Returns HTTP 200 if healthy, HTTP 503 if any dependency is down.
    """
    import redis.asyncio as aioredis
    from sqlalchemy import text

    db_ok = False
    redis_ok = False

    # DB ping
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        pass

    # Redis ping
    try:
        redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
        async with aioredis.from_url(redis_url, decode_responses=True) as r:
            await r.ping()
        redis_ok = True
    except Exception:
        pass

    healthy = db_ok and redis_ok
    payload = {
        "status": "healthy" if healthy else "degraded",
        "service": "auth-service",
        "version": APP_VERSION,
        "environment": ENVIRONMENT,
        "dependencies": {
            "postgresql": "ok" if db_ok else "unavailable",
            "redis": "ok" if redis_ok else "unavailable",
        },
    }
    from fastapi.responses import JSONResponse
    return JSONResponse(
        content=payload,
        status_code=200 if healthy else 503,
    )
