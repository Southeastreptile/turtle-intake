"""
Intake API router.

Endpoints:
  POST /api/intake/extract   — OCR a paper form photo, return extracted fields
"""

import logging

from fastapi import APIRouter, File, UploadFile, HTTPException

from models.intake import IntakeRecord, IntakeResponse
from services.ocr import extract_intake_fields

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["intake"])

_MAX_IMAGE_BYTES = 15 * 1024 * 1024  # 15 MB


@router.post("/intake/extract", response_model=IntakeResponse)
async def extract_intake(image: UploadFile = File(...)) -> IntakeResponse:
    """
    Receive an intake form photo and return extracted fields.
    The front-end presents these to the volunteer for review before they
    open the WRMD public form to submit.
    """
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type. Please upload an image (JPG, PNG, HEIC, etc.).",
        )

    image_bytes = await image.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(image_bytes) > _MAX_IMAGE_BYTES:
        mb = len(image_bytes) / (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"Image is too large ({mb:.1f} MB). Maximum allowed size is 15 MB.",
        )

    try:
        record = extract_intake_fields(image_bytes)
    except RuntimeError as exc:
        logger.error("OCR extraction failed: %s", exc)
        raise HTTPException(status_code=502, detail=str(exc))

    warnings: list[str] = []
    if not record.common_name:
        warnings.append("Species / Common Name could not be read — please fill it in.")
    if not record.found_at:
        warnings.append("Date found could not be read — please fill it in.")

    return IntakeResponse(extracted=record, warnings=warnings)
