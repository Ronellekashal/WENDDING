"""QR codes (SVG/PNG) et faire-part PDF (A5), aux couleurs du site."""
import io
from datetime import datetime
from pathlib import Path

import segno
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A5
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

from app.core.config import get_settings
from app.models.enums import InvitationKind
from app.models import Invitation

FONTS_DIR = Path(__file__).resolve().parent.parent / "assets" / "fonts"
CREAM, INK, MUTED, GOLD, LINE = (HexColor(c) for c in ("#fbf7f2", "#1f1a17", "#7a6e66", "#a8834a", "#e7ddd2"))
MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
          "septembre", "octobre", "novembre", "décembre"]
DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]

_fonts_ready = False


def _register_fonts() -> None:
    global _fonts_ready
    if _fonts_ready:
        return
    for name in ("CormorantGaramond-Light", "CormorantGaramond-Medium", "CormorantGaramond-Italic",
                 "Jost-Light", "Jost-Regular"):
        pdfmetrics.registerFont(TTFont(name, str(FONTS_DIR / f"{name}.ttf")))
    _fonts_ready = True


def qr_svg(payload: str) -> str:
    buf = io.BytesIO()
    segno.make(payload, error="m").save(buf, kind="svg", scale=8, border=2, dark="#1f1a17", light=None,
                                        xmldecl=False, svgns=True)
    return buf.getvalue().decode()


def qr_png(payload: str, scale: int = 10) -> bytes:
    buf = io.BytesIO()
    segno.make(payload, error="m").save(buf, kind="png", scale=scale, border=2, dark="#1f1a17", light="#ffffff")
    return buf.getvalue()


def guest_display_name(inv: Invitation) -> str:
    """Formule d'adresse : celle saisie par l'équipe, sinon selon le type d'invitation."""
    g = inv.guest
    if g.display_name:
        return g.display_name
    if inv.kind is InvitationKind.COUPLE:
        if g.partner_first_name:
            return f"{g.first_name} & {g.partner_first_name} {g.last_name}"
        return f"M. et Mme {g.last_name}"
    if inv.kind is InvitationKind.FAMILY:
        return f"Famille {g.last_name}"
    return f"{g.first_name} {g.last_name}"


def guest_greeting(inv: Invitation) -> str:
    """Prénom(s) pour saluer l'invité sur la page animée : « Jean », « Jean & Marie »…"""
    g = inv.guest
    if inv.kind is InvitationKind.COUPLE and g.partner_first_name:
        return f"{g.first_name} & {g.partner_first_name}"
    if inv.kind is InvitationKind.INDIVIDUAL:
        return g.first_name
    return guest_display_name(inv)


def _local(dt: datetime) -> datetime:
    return dt.astimezone(get_settings().tz)


def format_hour(dt: datetime) -> str:
    d = _local(dt)
    return f"{d.hour}h{d.minute:02d}"


def format_slot(starts: datetime, ends: datetime | None) -> str:
    return f"{format_hour(starts)} – {format_hour(ends)}" if ends else f"À partir de {format_hour(starts)}"


def format_day(dt: datetime) -> str:
    d = _local(dt)
    return f"{DAYS[d.weekday()].capitalize()} {d.day} {MONTHS[d.month - 1]} {d.year}"


def _centered(c: Canvas, text: str, y: float, font: str, size: float, color=INK) -> None:
    c.setFont(font, size)
    c.setFillColor(color)
    c.drawCentredString(A5[0] / 2, y, text)


def _two_tone(c: Canvas, y: float, muted: str, gold: str) -> None:
    """Une ligne centrée en deux styles : texte discret puis mention dorée."""
    f1, s1, f2, s2 = "Jost-Light", 8.3, "CormorantGaramond-Italic", 10.5
    total = pdfmetrics.stringWidth(muted, f1, s1) + pdfmetrics.stringWidth(gold, f2, s2)
    x = (A5[0] - total) / 2
    c.setFont(f1, s1)
    c.setFillColor(MUTED)
    c.drawString(x, y, muted)
    c.setFont(f2, s2)
    c.setFillColor(GOLD)
    c.drawString(x + pdfmetrics.stringWidth(muted, f1, s1), y, gold)


def _wrap(text: str, font: str, size: float, width: float) -> list[str]:
    lines, current = [], ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if pdfmetrics.stringWidth(trial, font, size) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def invitation_pdf(inv: Invitation, payload: str) -> bytes:
    """Faire-part A5 : en-tête, formule personnalisée, cérémonies autorisées, places, QR code."""
    _register_fonts()
    w, h = A5
    buf = io.BytesIO()
    c = Canvas(buf, pagesize=A5)
    c.setTitle(f"Invitation {inv.code} — Hervé & Esther")
    c.setAuthor("Hervé & Esther")

    c.setFillColor(CREAM)
    c.rect(0, 0, w, h, stroke=0, fill=1)
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.6)
    c.rect(8 * mm, 8 * mm, w - 16 * mm, h - 16 * mm, stroke=1, fill=0)
    c.setLineWidth(0.3)
    c.rect(10 * mm, 10 * mm, w - 20 * mm, h - 20 * mm, stroke=1, fill=0)

    y = h - 27 * mm
    _centered(c, "H & E", y, "CormorantGaramond-Light", 15, GOLD)
    y -= 13 * mm
    _centered(c, "Hervé & Esther", y, "CormorantGaramond-Light", 34)
    y -= 8 * mm
    _centered(c, "ont la joie de vous convier à leur mariage", y, "CormorantGaramond-Italic", 13, MUTED)

    y -= 13 * mm
    _centered(c, "À l'attention de", y, "Jost-Light", 8, MUTED)
    y -= 7 * mm
    _centered(c, guest_display_name(inv), y, "CormorantGaramond-Medium", 18)
    if inv.personal_message:
        lines = _wrap(inv.personal_message, "CormorantGaramond-Italic", 11, w - 46 * mm)
        if len(lines) > 2:
            lines = lines[:2]
            lines[1] = lines[1].rstrip(".,;") + "…"
        for line in lines:
            y -= 5.2 * mm
            _centered(c, line, y, "CormorantGaramond-Italic", 11, MUTED)

    events = sorted(inv.events, key=lambda ie: (ie.event.sort_order, ie.event.starts_at))
    y -= 10 * mm
    _centered(c, format_day(events[0].event.starts_at) + " · Lubumbashi", y, "Jost-Regular", 9.5)
    c.setStrokeColor(LINE)
    c.line(w / 2 - 20 * mm, y - 4 * mm, w / 2 + 20 * mm, y - 4 * mm)

    y -= 12 * mm
    for ie in events:
        ev = ie.event
        c.setFillColor(HexColor((ev.theme or {}).get("primary", "#a8834a")))
        c.circle(w / 2, y + 6.4 * mm, 0.8 * mm, stroke=0, fill=1)
        _centered(c, ev.name, y, "CormorantGaramond-Medium", 14)
        y -= 4.8 * mm
        address = (ev.address or "").replace(", Lubumbashi", "")
        venue = ev.venue_name + (f", {address}" if address else "")
        _centered(c, f"{format_slot(ev.starts_at, ev.ends_at)}  ·  {venue}", y, "Jost-Regular", 8.3)
        y -= 4.6 * mm
        seats = "Valable pour 1 personne" if ie.seats_allowed == 1 else f"Valable pour {ie.seats_allowed} personnes"
        dress = f"Dress code : {ev.dress_code}  ·  " if ev.dress_code else ""
        _two_tone(c, y, dress, seats)
        y -= 9.5 * mm

    # QR code : s'adapte à la place restante (entre 24 et 32 mm)
    qr_y = 21 * mm
    size = max(24 * mm, min(32 * mm, y + 4 * mm - qr_y))
    c.drawImage(ImageReader(io.BytesIO(qr_png(payload, scale=8))), (w - size) / 2, qr_y, size, size)
    _centered(c, inv.code, qr_y - 4.5 * mm, "Jost-Regular", 8.5)
    _centered(c, "À présenter à l'accueil — personnel et non transférable", qr_y - 8.5 * mm, "Jost-Light", 7, MUTED)

    c.showPage()
    c.save()
    return buf.getvalue()
