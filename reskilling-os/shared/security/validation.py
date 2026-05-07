import os
import sys
import logging

def validate_startup_secrets(required_secrets: list):
    """
    Ensure all critical environment variables are set before service starts.
    Crashes early if secrets are missing.
    """
    missing = []
    for secret in required_secrets:
        val = os.getenv(secret)
        if not val or val.strip() == "":
            missing.append(secret)
    
    if missing:
        logging.critical(f"STARTUP FAILED: Missing required secrets: {', '.join(missing)}")
        # In production, we want the pod to crash so it's restarted/fixed
        sys.exit(1)
    
    logging.info("Secrets validation successful.")

def mask_secret(value: str) -> str:
    """Mask a secret for safe display (e.g. settings page)."""
    if not value: return ""
    return value[:4] + "*" * (len(value) - 8) + value[-4:] if len(value) > 8 else "****"
