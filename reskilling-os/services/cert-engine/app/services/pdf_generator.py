"""
Professional PDF certificate generator using reportlab.
Produces A4 landscape certificates with navy+gold design and embedded QR codes.
"""
import io
import qrcode
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor
from reportlab.lib.units import inch, mm
from reportlab.pdfgen import canvas
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from PIL import Image as PILImage


# ── Design Constants ──────────────────────────────────────────────────
NAVY = HexColor("#1B2A4A")
GOLD = HexColor("#C9A84C")
LIGHT_GOLD = HexColor("#EDE0C8")
WHITE = HexColor("#FFFFFF")
LIGHT_GRAY = HexColor("#F5F5F5")
DARK_TEXT = HexColor("#2C2C2C")


def _generate_qr_image(data: str) -> io.BytesIO:
    """Generate a QR code image in-memory from a URL string."""
    qr = qrcode.QRCode(version=1, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=8, border=2)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#1B2A4A", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf


def generate_certificate_pdf(
    certificate_number: str,
    recipient_name: str,
    skill_domains: list,
    assessment_score: float,
    issued_at_str: str,
    expires_at_str: str | None,
    verification_url: str,
    issuing_authority: str = "Reskilling OS Platform",
) -> bytes:
    """
    Generates a complete professional certificate PDF and returns raw bytes.
    A4 Landscape. Dark navy background with gold accents.
    """
    buf = io.BytesIO()
    page_w, page_h = landscape(A4)
    c = canvas.Canvas(buf, pagesize=landscape(A4))

    # ── 1. Background ─────────────────────────────────────────────────
    c.setFillColor(NAVY)
    c.rect(0, 0, page_w, page_h, fill=True, stroke=False)

    # Inner white panel (with margin)
    margin = 30
    c.setFillColor(WHITE)
    c.roundRect(margin, margin, page_w - 2 * margin, page_h - 2 * margin, 12, fill=True, stroke=False)

    # Gold accent border inside the white panel
    accent_m = 42
    c.setStrokeColor(GOLD)
    c.setLineWidth(2)
    c.roundRect(accent_m, accent_m, page_w - 2 * accent_m, page_h - 2 * accent_m, 8, fill=False, stroke=True)

    # ── 2. Decorative gold corner flourishes ──────────────────────────
    flourish_size = 30
    c.setFillColor(GOLD)
    for x, y in [(accent_m, page_h - accent_m - flourish_size),
                 (page_w - accent_m - flourish_size, page_h - accent_m - flourish_size),
                 (accent_m, accent_m),
                 (page_w - accent_m - flourish_size, accent_m)]:
        c.rect(x, y, flourish_size, flourish_size, fill=True, stroke=False)

    # ── 3. Header: Issuing Authority ──────────────────────────────────
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(page_w / 2, page_h - 85, issuing_authority.upper())

    # ── 4. Title ──────────────────────────────────────────────────────
    c.setFillColor(NAVY)
    c.setFont("Times-Bold", 36)
    c.drawCentredString(page_w / 2, page_h - 135, "Certificate of Achievement")

    # Gold divider line
    c.setStrokeColor(GOLD)
    c.setLineWidth(1.5)
    line_y = page_h - 150
    c.line(page_w / 2 - 120, line_y, page_w / 2 + 120, line_y)

    # ── 5. Preamble text ─────────────────────────────────────────────
    c.setFillColor(DARK_TEXT)
    c.setFont("Helvetica", 13)
    c.drawCentredString(page_w / 2, page_h - 180, "This is to certify that")

    # ── 6. Recipient Name ─────────────────────────────────────────────
    c.setFillColor(NAVY)
    c.setFont("Times-Bold", 32)
    c.drawCentredString(page_w / 2, page_h - 225, recipient_name)

    # Another gold line under the name
    c.setStrokeColor(GOLD)
    c.setLineWidth(1)
    c.line(page_w / 2 - 150, page_h - 240, page_w / 2 + 150, page_h - 240)

    # ── 7. Description ────────────────────────────────────────────────
    c.setFillColor(DARK_TEXT)
    c.setFont("Helvetica", 12)
    c.drawCentredString(page_w / 2, page_h - 265, "has successfully demonstrated proficiency in:")

    # ── 8. Skill Domains ──────────────────────────────────────────────
    c.setFont("Helvetica-Bold", 14)
    c.setFillColor(NAVY)
    skills_text = "  •  ".join(skill_domains[:6])  # max 6 to fit
    c.drawCentredString(page_w / 2, page_h - 295, skills_text)

    # ── 9. Score Badge ────────────────────────────────────────────────
    badge_x = page_w / 2
    badge_y = page_h - 345
    badge_r = 28
    c.setFillColor(GOLD)
    c.circle(badge_x, badge_y, badge_r, fill=True, stroke=False)
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(badge_x, badge_y - 6, f"{assessment_score:.0f}%")

    c.setFillColor(DARK_TEXT)
    c.setFont("Helvetica", 9)
    c.drawCentredString(badge_x, badge_y - badge_r - 14, "Assessment Score")

    # ── 10. Dates & Certificate Number ────────────────────────────────
    footer_y = 110
    c.setFont("Helvetica", 10)
    c.setFillColor(DARK_TEXT)

    c.drawString(accent_m + 30, footer_y, f"Issued: {issued_at_str}")
    if expires_at_str:
        c.drawString(accent_m + 30, footer_y - 16, f"Expires: {expires_at_str}")
    else:
        c.drawString(accent_m + 30, footer_y - 16, "Expires: Never")

    c.drawString(accent_m + 30, footer_y - 36, f"Certificate No: {certificate_number}")

    # ── 11. Digital Signature Placeholder ─────────────────────────────
    sig_x = page_w / 2
    sig_y = footer_y - 5
    c.setStrokeColor(DARK_TEXT)
    c.setLineWidth(0.8)
    c.line(sig_x - 60, sig_y, sig_x + 60, sig_y)
    c.setFont("Helvetica", 9)
    c.drawCentredString(sig_x, sig_y - 14, "Authorized Signature")

    # ── 12. QR Code (bottom right) ───────────────────────────────────
    qr_buf = _generate_qr_image(verification_url)
    # reportlab needs a file-like from PIL or temp path.  We use ImageReader.
    from reportlab.lib.utils import ImageReader
    qr_reader = ImageReader(qr_buf)
    qr_size = 90
    qr_x = page_w - accent_m - qr_size - 20
    qr_y = accent_m + 15
    c.drawImage(qr_reader, qr_x, qr_y, width=qr_size, height=qr_size)

    c.setFont("Helvetica", 7)
    c.setFillColor(DARK_TEXT)
    c.drawCentredString(qr_x + qr_size / 2, qr_y - 10, "Scan to verify")

    # ── Finalize ──────────────────────────────────────────────────────
    c.showPage()
    c.save()
    return buf.getvalue()
