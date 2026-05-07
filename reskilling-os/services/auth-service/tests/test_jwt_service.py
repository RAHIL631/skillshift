
import pytest
import uuid
from app.services import jwt_service
from datetime import timedelta

def test_create_access_token():
    token = jwt_service.create_access_token("user123", "worker")
    assert token is not None
    assert len(token.split(".")) == 3

@pytest.mark.asyncio
async def test_verify_access_token_success():
    token = jwt_service.create_access_token("user123", "worker")
    payload = await jwt_service.verify_access_token(token)
    assert payload["sub"] == "user123"
    assert payload["role"] == "worker"

@pytest.mark.asyncio
async def test_verify_access_token_invalid():
    with pytest.raises(Exception):
        await jwt_service.verify_access_token("not.a.token")

def test_create_refresh_token():
    token = jwt_service.create_refresh_token("user123")
    assert token is not None

@pytest.mark.asyncio
async def test_blacklist_logic():
    # Only tests the call doesn't crash since it uses redis mock
    await jwt_service.blacklist_token("jti-123", 10)
    await jwt_service.blacklist_token_from_raw(jwt_service.create_access_token("u", "r"))

def test_password_reset_token():
    token = jwt_service.create_password_reset_token("user123")
    assert token is not None

@pytest.mark.asyncio
async def test_verify_reset_token_success():
    token = jwt_service.create_password_reset_token("user123")
    payload = await jwt_service.verify_reset_token(token)
    assert payload["sub"] == "user123"
    assert payload["type"] == "password_reset"

def test_email_verify_token():
    token = jwt_service.create_email_verify_token("user123")
    assert token is not None

@pytest.mark.asyncio
async def test_verify_email_token_success():
    token = jwt_service.create_email_verify_token("user123")
    payload = await jwt_service.verify_email_token(token)
    assert payload["sub"] == "user123"
    assert payload["type"] == "email_verify"
