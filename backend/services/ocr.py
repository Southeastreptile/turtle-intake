"""
OCR service — Gemini 3.1 Pro multimodal extraction.

Sends the intake form image directly to Gemini with a structured prompt.
Gemini reads the handwriting and returns a JSON object with all fields —
no regex parsing needed.
"""

import base64
import json
import logging
import os

import google.generativeai as genai

from models.intake import IntakeRecord
from utils.dates import parse_date

logger = logging.getLogger(__name__)

_PROMPT = """
You are processing a SERC (Southeastern Reptile Conservation) wildlife intake form photograph.

The form has these fields (some may be blank or hard to read):
- Animal Type/Species
- Date found
- Reason (checkboxes): Injured, Orphaned, Displaced, Sick, Nest or eggs, Other
- Address or landmark (where the animal was found)
- Your name (the rescuer's full name)
- Phone
- Your address (the rescuer's home address — may say "Same" or "N/A")
- City or county (city/county where the animal was found)
- Food or water given (checkbox: No or Yes + description)
- What happened (free text describing circumstances)

Extract these fields and return ONLY a valid JSON object with these keys:

- common_name: species or common name (e.g. "Eastern Box Turtle", "Box Turtle")
- found_at: date the animal was found, YYYY-MM-DD format (form uses M-D-YY, e.g. "9-10-26" = "2026-09-10")
- rescuer_name: full name from "Your name" field (e.g. "Julie Smith", "Frank")
- rescuer_phone: phone number (digits and punctuation as written)
- rescuer_address: home address — use null if blank or "N/A"; use "same" if it says "Same"
- address_found: street address or landmark where animal was found
- city_found: city or county where animal was found
- reason: exactly one of "Injured", "Orphaned", "Displaced", "Sick", "Nest or eggs", "Other" — whichever has a checkmark, X, or circle; null if none
- what_happened: text from "What happened" field
- food_or_water: null if "No" is checked or blank; otherwise the description from the "Yes, what:" line

Rules:
- Use null for any field that is blank, illegible, or absent
- Dates must be YYYY-MM-DD; assume year 2026 for two-digit years like "26"
- common_name is the most important field — do your best even if handwriting is difficult
- Return only the raw JSON object, starting with { and ending with }
""".strip()

WRMD_FORM_URL = (
    "https://wrmd.org/embed/public-animal-report-form/"
    "9D9Nt4EneooYqSF2LIknuWWBCCtd799ujlYvMBqeNcv3xW7B/"
)


def extract_intake_fields(image_bytes: bytes) -> IntakeRecord:
    """
    Send the intake form image to Gemini 3.1 Pro and parse the response
    into an IntakeRecord. Raises RuntimeError on API failure.
    """
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel("gemini-3.1-pro-preview")

    mime_type = _detect_mime(image_bytes)
    image_part = {
        "mime_type": mime_type,
        "data": base64.b64encode(image_bytes).decode("utf-8"),
    }

    try:
        response = model.generate_content([image_part, _PROMPT])
    except Exception as exc:
        raise RuntimeError(f"Gemini API error: {exc}") from exc

    raw = response.text.strip()
    logger.info("Gemini raw response:\n%s", raw)

    # Strip markdown fences if Gemini added them despite instructions
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        logger.error("Failed to parse Gemini JSON: %s\nRaw: %s", exc, raw)
        raise RuntimeError(f"Gemini returned unparseable response: {exc}") from exc

    def _date(val: str | None) -> str | None:
        if not val:
            return None
        return parse_date(val) or val

    def _str(val) -> str | None:
        return str(val).strip() if val else None

    # Split "rescuer_name" into first / last
    raw_name = _str(data.get("rescuer_name")) or ""
    name_parts = raw_name.split(None, 1)
    rescuer_first = name_parts[0] if name_parts else None
    rescuer_last  = name_parts[1] if len(name_parts) > 1 else None

    # "same" means rescuer address = where found
    raw_addr = _str(data.get("rescuer_address"))
    rescuer_address_same = (raw_addr or "").lower() in ("same", "same as above", "^")
    rescuer_address = None if rescuer_address_same else (None if raw_addr in (None, "n/a", "N/A") else raw_addr)

    found_at = _date(data.get("found_at")) or ""

    return IntakeRecord(
        common_name=_str(data.get("common_name")) or "",
        found_at=found_at,
        rescuer_first_name=rescuer_first,
        rescuer_last_name=rescuer_last,
        rescuer_phone=_str(data.get("rescuer_phone")),
        rescuer_address=rescuer_address,
        rescuer_address_same_as_found=rescuer_address_same,
        address_found=_str(data.get("address_found")),
        city_found=_str(data.get("city_found")),
        reasons_for_admission=_str(data.get("reason")),
        notes_about_rescue=_str(data.get("what_happened")),
        care_by_rescuer=_str(data.get("food_or_water")),
    )


def _detect_mime(image_bytes: bytes) -> str:
    """Detect image MIME type from magic bytes."""
    if image_bytes[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if image_bytes[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if image_bytes[:4] in (b"GIF8", b"GIF9"):
        return "image/gif"
    if image_bytes[:4] == b"RIFF" and image_bytes[8:12] == b"WEBP":
        return "image/webp"
    if image_bytes[:4] == b"%PDF":
        return "application/pdf"
    return "image/jpeg"
