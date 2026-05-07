
import pytest
import respx
from httpx import Response
from unittest.mock import patch, AsyncMock
import os

from app.services import email_service

@pytest.mark.asyncio
async def test_base_template():
    html = email_service._base_template("Test Title", "<p>Test Body</p>")
    assert "Test Title" in html
    assert "Test Body" in html
    assert "Reskilling OS" in html

@pytest.mark.asyncio
async def test_send_dev_mode(capsys):
    # Setup: no API key, no SMTP user
    with patch.dict(os.environ, {"EMAIL_BACKEND": "smtp", "SMTP_USER": "", "SENDGRID_API_KEY": ""}):
        # We need to reload the module or just patch the variables inside the function if they were already cached
        # In email_service.py they are read at module level. Let's patch them.
        with patch("app.services.email_service.EMAIL_BACKEND", "smtp"), \
             patch("app.services.email_service.SMTP_USER", None), \
             patch("app.services.email_service.SENDGRID_API_KEY", None):
            
            await email_service._send("test@example.com", "Subject", "<html></html>", "Text Body")
            
    captured = capsys.readouterr()
    assert "[DEV EMAIL]" in captured.out
    assert "To: test@example.com" in captured.out

@pytest.mark.asyncio
async def test_send_via_smtp():
    with patch("app.services.email_service.EMAIL_BACKEND", "smtp"), \
         patch("app.services.email_service.SMTP_USER", "user"), \
         patch("app.services.email_service.SMTP_PASS", "pass"), \
         patch("aiosmtplib.send", new_callable=AsyncMock) as mock_send:
        
        await email_service._send("test@example.com", "Subject", "<html></html>", "Text Body")
        mock_send.assert_called_once()

@pytest.mark.asyncio
async def test_send_via_sendgrid():
    import respx
    from httpx import Response
    
    with patch("app.services.email_service.EMAIL_BACKEND", "sendgrid"), \
         patch("app.services.email_service.SENDGRID_API_KEY", "sg_key"), \
         respx.mock:
        
        respx.post("https://api.sendgrid.com/v3/mail/send").mock(return_value=Response(202))
        
        await email_service._send("test@example.com", "SG Subject", "<html></html>", "SG Text Body")
        assert len(respx.calls) == 1

@pytest.mark.asyncio
async def test_public_methods():
    with patch("app.services.email_service._send", new_callable=AsyncMock) as mock_send:
        await email_service.send_verification_email("test@example.com", "token123")
        mock_send.assert_called_once()
        
        await email_service.send_password_reset_email("test@example.com", "token456")
        assert mock_send.call_count == 2
        
        await email_service.send_login_alert_email("test@example.com", "127.0.0.1")
        assert mock_send.call_count == 3
