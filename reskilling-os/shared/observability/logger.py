import structlog
import logging
import sys
import os
import uuid
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

def setup_logging(service_name: str):
    """Configure structured logging with structlog."""
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            structlog.processors.StackInfoRenderer(),
            structlog.dev.set_exc_info,
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.JSONRenderer() if os.getenv("LOG_FORMAT", "json") == "json" else structlog.dev.ConsoleRenderer()
        ],
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )
    
    # Return a specialized logger for the service
    return structlog.get_logger(service=service_name)

class LoggingMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, service_name: str):
        super().__init__(app)
        self.service_name = service_name
        self.logger = structlog.get_logger(service=service_name)

    async def dispatch(self, request: Request, call_next):
        # Correlate logs via X-Request-ID
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        user_id = getattr(request.state, "user_id", "anonymous")
        
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            user_id=user_id,
            path=request.url.path,
            method=request.method
        )
        
        start_time = time.time()
        response = await call_next(request)
        duration = time.time() - start_time
        
        self.logger.info(
            "request_finished",
            status_code=response.status_code,
            duration=duration
        )
        
        response.headers["X-Request-ID"] = request_id
        return response
