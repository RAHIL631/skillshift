import logging
import json
import sys
import os
from datetime import datetime

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "service": os.getenv("SERVICE_NAME", "unknown-service"),
            "module": record.module,
        }
        if hasattr(record, "audit_event"):
            log_entry["audit_event"] = record.audit_event
        if hasattr(record, "user_id"):
            log_entry["user_id"] = record.user_id
        
        return json.dumps(log_entry)

def setup_audit_logger():
    """Configure structured JSON logging to stdout."""
    logger = logging.getLogger("audit")
    logger.setLevel(logging.INFO)
    
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JSONFormatter())
    
    # Avoid duplicate logs if already configured
    if not logger.handlers:
        logger.addHandler(handler)
    
    return logger

audit_logger = setup_audit_logger()

def log_audit_event(event_type: str, user_id: str, message: str, extra: dict = None):
    """Log a security or administrative audit event."""
    log_data = {
        "audit_event": event_type,
        "user_id": user_id,
        "details": extra or {}
    }
    audit_logger.info(message, extra=log_data)
