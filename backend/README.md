# NextStep AI Backend

FastAPI scaffold for the NextStep AI platform.

## Run locally

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Planned integrations

- Supabase Auth for authentication and session handling
- Supabase Postgres for persistent user, resume, and analytics data
- Supabase Storage for resume uploads
- Gemini API for analysis, roadmaps, and interview generation
