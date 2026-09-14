from pydantic import BaseModel


class IntakeRecord(BaseModel):
    """
    Fields extracted from a SERC paper intake form.
    Maps directly to the WRMD public intake form fields.
    """

    common_name: str                              # REQUIRED — e.g. "Eastern Box Turtle"
    found_at: str                                 # REQUIRED — YYYY-MM-DD (date animal was found)
    rescuer_first_name: str | None = None
    rescuer_last_name: str | None = None
    rescuer_phone: str | None = None
    rescuer_address: str | None = None
    rescuer_address_same_as_found: bool = False   # True when form says "Same"
    address_found: str | None = None              # street address / landmark where found
    city_found: str | None = None
    reasons_for_admission: str | None = None      # Injured | Orphaned | Displaced | Sick | Nest or eggs | Other
    notes_about_rescue: str | None = None         # "What happened" free text
    care_by_rescuer: str | None = None            # food/water/care given


class IntakeResponse(BaseModel):
    """Response returned to the front-end after extraction."""

    extracted: IntakeRecord
    warnings: list[str] = []
