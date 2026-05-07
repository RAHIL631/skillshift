"""
Async email service for the auth microservice.

Supports two delivery backends:
  1. SendGrid (HTTP API) — preferred for production.
  2. Async SMTP (aiosmtplib) — fallback / local dev via Mailtrap.

Backend is selected by the EMAIL_BACKEND environment variable:
  EMAIL_BACKEND=sendgrid  → uses SENDGRID_API_KEY
  EMAIL_BACKEND=smtp      → uses SMTP_* variables
"""
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

import aiosmtplib
import httpx

# ─── Config ───────────────────────────────────────────────────────────────────
EMAIL_BACKEND: str = os.environ.get("EMAIL_BACKEND", "smtp")
EMAIL_FROM: str = os.environ.get("EMAIL_FROM", "noreply@reskillingos.com")
EMAIL_FROM_NAME: str = os.environ.get("EMAIL_FROM_NAME", "Reskilling OS")
FRONTEND_URL: str = os.environ.get("FRONTEND_URL", "http://localhost:3000")

# SendGrid
SENDGRID_API_KEY: Optional[str] = os.environ.get("SENDGRID_API_KEY")

# SMTP
SMTP_HOST: str = os.environ.get("SMTP_HOST", "smtp.mailtrap.io")
SMTP_PORT: int = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER: Optional[str] = os.environ.get("SMTP_USER")
SMTP_PASS: Optional[str] = os.environ.get("SMTP_PASS")
SMTP_TLS: bool = os.environ.get("SMTP_TLS", "true").lower() == "true"


# ─── Internal send helpers ────────────────────────────────────────────────────

async def _send_via_smtp(to: str, subject: str, html: str, text: str) -> None:
    """
    Deliver a single email via SMTP using aiosmtplib.

    Args:
        to: Recipient email address.
        subject: Email subject line.
        html: HTML body.
        text: Plain-text fallback body.
    """
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{EMAIL_FROM_NAME} <{EMAIL_FROM}>"
    msg["To"] = to
    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    await aiosmtplib.send(
        msg,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        username=SMTP_USER,
        password=SMTP_PASS,
        start_tls=SMTP_TLS,
    )


async def _send_via_sendgrid(to: str, subject: str, html: str, text: str) -> None:
    """
    Deliver a single email via the SendGrid v3 Mail Send API.

    Args:
        to: Recipient email address.
        subject: Email subject line.
        html: HTML body.
        text: Plain-text fallback body.
    """
    payload = {
        "personalizations": [{"to": [{"email": to}]}],
        "from": {"email": EMAIL_FROM, "name": EMAIL_FROM_NAME},
        "subject": subject,
        "content": [
            {"type": "text/plain", "value": text},
            {"type": "text/html", "value": html},
        ],
    }
    headers = {
        "Authorization": f"Bearer {SENDGRID_API_KEY}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.post(
            "https://api.sendgrid.com/v3/mail/send",
            json=payload,
            headers=headers,
        )
        resp.raise_for_status()


async def _send(to: str, subject: str, html: str, text: str) -> None:
    """
    Route email to the configured backend.

    In development (no SMTP_USER and no SENDGRID_API_KEY) the email body
    is printed to stdout so you can copy the link during local testing.

    Args:
        to: Recipient email address.
        subject: Email subject line.
        html: HTML body.
        text: Plain-text fallback body.
    """
    if EMAIL_BACKEND == "sendgrid" and SENDGRID_API_KEY:
        await _send_via_sendgrid(to, subject, html, text)
    elif SMTP_USER and SMTP_PASS:
        await _send_via_smtp(to, subject, html, text)
    else:
        # Dev mode: print rather than send
        print(f"\n{'='*60}")
        print(f"[DEV EMAIL] To: {to}")
        print(f"[DEV EMAIL] Subject: {subject}")
        print(f"[DEV EMAIL] Body:\n{text}")
        print(f"{'='*60}\n")


# ─── HTML templates ───────────────────────────────────────────────────────────

def _base_template(title: str, body_html: str) -> str:
    """Wrap email content in a responsive HTML shell."""
    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0"
             style="background:#1e293b;border-radius:12px;overflow:hidden;max-width:560px;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0ea5e9,#818cf8);padding:28px 40px;">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">
              🎯 Reskilling OS
            </h1>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;color:#e2e8f0;font-size:15px;line-height:1.7;">
            {body_html}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px;background:#0f172a;text-align:center;
                     color:#475569;font-size:12px;">
            © 2026 Reskilling OS · You received this because you signed up at reskillingos.com
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
""".strip()


# ─── Public API ───────────────────────────────────────────────────────────────

async def send_verification_email(email: str, token: str) -> None:
    """
    Send an email address verification link.

    Args:
        email: Recipient's email address.
        token: Signed JWT email-verify token.
    """
    verify_url = f"{FRONTEND_URL}/auth/verify-email?token={token}"
    subject = "Verify your Reskilling OS account"
    body_html = f"""
        <h2 style="color:#f1f5f9;margin-top:0;">Confirm your email</h2>
        <p>Thanks for joining Reskilling OS! Click the button below to verify your
           email address and get started on your reskilling journey.</p>
        <p style="margin:28px 0;">
          <a href="{verify_url}"
             style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#0ea5e9,#818cf8);
                    color:#fff;text-decoration:none;border-radius:8px;font-weight:700;font-size:15px;">
            Verify Email Address
          </a>
        </p>
        <p style="color:#94a3b8;font-size:13px;">
          This link expires in <strong>24 hours</strong>.<br>
          If you didn't create an account, you can safely ignore this email.
        </p>
        <p style="color:#475569;font-size:12px;word-break:break-all;">
          Or copy this link: {verify_url}
        </p>
    """
    text = (
        f"Verify your Reskilling OS account\n\n"
        f"Click the link below (expires in 24 hours):\n{verify_url}\n\n"
        f"If you didn't create an account, ignore this email."
    )
    await _send(email, subject, _base_template(subject, body_html), text)


async def send_password_reset_email(email: str, token: str) -> None:
    """
    Send a password reset link.

    Args:
        email: Recipient's email address.
        token: Signed JWT password-reset token.
    """
    reset_url = f"{FRONTEND_URL}/auth/reset-password?token={token}"
    subject = "Reset your Reskilling OS password"
    body_html = f"""
        <h2 style="color:#f1f5f9;margin-top:0;">Password reset request</h2>
        <p>We received a request to reset the password for your account.
           Click the button below to choose a new password.</p>
        <p style="margin:28px 0;">
          <a href="{reset_url}"
             style="display:inline-block;padding:14px 28px;
                    background:linear-gradient(135deg,#ef4444,#dc2626);
                    color:#fff;text-decoration:none;border-radius:8px;font-weight:700;font-size:15px;">
            Reset Password
          </a>
        </p>
        <p style="color:#94a3b8;font-size:13px;">
          This link expires in <strong>1 hour</strong>.<br>
          If you didn't request a password reset, please ignore this email and
          your password will remain unchanged.
        </p>
        <p style="color:#475569;font-size:12px;word-break:break-all;">
          Or copy this link: {reset_url}
        </p>
    """
    text = (
        f"Reset your Reskilling OS password\n\n"
        f"Click the link below (expires in 1 hour):\n{reset_url}\n\n"
        f"If you didn't request this, ignore this email."
    )
    await _send(email, subject, _base_template(subject, body_html), text)


async def send_login_alert_email(email: str, ip_address: str) -> None:
    """
    Notify a user of a new login from an unrecognised IP (optional security feature).

    Args:
        email: Account email address.
        ip_address: The IP from which the new login occurred.
    """
    subject = "New login to your Reskilling OS account"
    body_html = f"""
        <h2 style="color:#f1f5f9;margin-top:0;">New sign-in detected</h2>
        <p>Your account was just accessed from IP address <strong>{ip_address}</strong>.</p>
        <p>If this was you, no action is needed.</p>
        <p>If you don't recognise this activity, please
           <a href="{FRONTEND_URL}/auth/forgot-password"
              style="color:#0ea5e9;">reset your password immediately</a>.
        </p>
    """
    text = (
        f"New login to your Reskilling OS account from {ip_address}.\n"
        f"If this wasn't you, reset your password at: {FRONTEND_URL}/auth/forgot-password"
    )
    await _send(email, subject, _base_template(subject, body_html), text)
