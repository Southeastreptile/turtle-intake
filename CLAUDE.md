# CLAUDE.md — SERC Wildlife Intake

Volunteers photograph a paper intake sheet, the app uses Gemini OCR to extract the fields for review, then opens the WRMD public intake form in a new tab for submission. The volunteer uses the app's reference card while filling the WRMD form.

- **Frontend (live):** https://intake.southeastreptile.org (Firebase Hosting: serc-turtle-intake)
- **Backend (live):** https://serc-intake-api-4d3j3nugya-uk.a.run.app (Cloud Run)
- **WRMD public form:** https://wrmd.org/embed/public-animal-report-form/9D9Nt4EneooYqSF2LIknuWWBCCtd799ujlYvMBqeNcv3xW7B/
- Keep git commit messages brief.

---

## Flow

1. Volunteer photographs the SERC paper intake form
2. App sends image to backend → Gemini 3.1 Pro extracts fields into `IntakeRecord`
3. Volunteer reviews and corrects OCR output on the Review screen
4. "Open WRMD Form" button opens the WRMD public form in a new tab
5. App displays a reference card so the volunteer can type the data into WRMD

---

## File Map

```
turtle-intake/
├── .github/workflows/deploy.yml   # CI/CD — push to main deploys backend + frontend
├── firebase.json
├── frontend/
│   ├── .env.production            # production API URL
│   └── src/
│       ├── assets/logo.png
│       ├── components/
│       │   ├── UploadForm/        # photo upload + size validation
│       │   └── ReviewForm/        # edit extracted fields, "Open WRMD Form" button
│       ├── services/api.js        # axios wrapper for /api/intake/extract
│       ├── theme.js               # MUI theme (SERC earth tones)
│       └── App.jsx                # step flow: upload → review → reference card
└── backend/
    ├── Dockerfile
    ├── main.py                    # FastAPI app, CORS, router mount
    ├── routers/intake.py          # POST /api/intake/extract
    ├── services/
    │   └── ocr.py                 # Gemini 3.1 Pro multimodal → IntakeRecord
    ├── models/intake.py           # IntakeRecord, IntakeResponse
    ├── utils/dates.py             # M-D-YY → YYYY-MM-DD
    └── requirements.txt
```

---

## Paper Form Fields → IntakeRecord Mapping

| Paper form label       | IntakeRecord field             |
|------------------------|-------------------------------|
| Animal Type/Species    | `common_name`                 |
| Date found             | `found_at`                    |
| Reason (checkbox)      | `reasons_for_admission`       |
| Address or landmark    | `address_found`               |
| Your name              | `rescuer_first_name` + `rescuer_last_name` (split on first space) |
| Phone                  | `rescuer_phone`               |
| Your address           | `rescuer_address` (null if "Same" / "N/A") |
| "Same" address         | `rescuer_address_same_as_found = True` |
| City or county         | `city_found`                  |
| Food or water given    | `care_by_rescuer`             |
| What happened          | `notes_about_rescue`          |

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Value |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Not used (kept for potential future use) |
| `FRONTEND_ORIGIN` | Allowed CORS origins (comma-separated) |
| `GEMINI_API_KEY` | From https://aistudio.google.com/app/apikey |

### Frontend (`frontend/.env`)
```
REACT_APP_API_BASE_URL=http://localhost:8000
```

---

## Running Locally

```bash
# Backend
cd backend && source venv/bin/activate
uvicorn main:app --reload --port 8000

# Frontend
cd frontend && npm start   # http://localhost:3000
```

---

## Conventions

- React: functional components + hooks only; MUI `sx`/`styled()` for styling
- Python: FastAPI, pydantic models for all I/O, type hints everywhere, PEP 8
- Secrets in `.env` only — never hard-coded; `.env` is gitignored

## Critical Gotchas

- **Gemini model:** `gemini-3.1-pro-preview` — do not change without testing OCR quality
- **Date format:** paper form uses M-D-YY (e.g. "9-10-26"); `utils/dates.parse_date()` normalises to YYYY-MM-DD
- **Rescuer name:** single field on paper form → split on first space into first/last in `ocr.py`
- **"Same" address:** if rescuer writes "Same", set `rescuer_address_same_as_found = True` and `rescuer_address = None`
