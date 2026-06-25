# NextStep AI

NextStep AI is an AI-powered career development and internship readiness platform for students, freshers, and early-career job seekers.

## Included in this scaffold

- `frontend/`: Vite + React MVP UI with a premium dark SaaS design and all major product modules represented
- `backend/`: FastAPI API scaffold with dashboard data contracts and module endpoints

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Suggested next integrations

1. Connect Supabase Auth for real registration, login, and protected routes.
2. Persist resume uploads and analyses in Supabase Postgres and Storage.
3. Replace mock analytics with Gemini-powered resume, skill gap, and interview services.
4. Add charts with Recharts and motion transitions with Framer Motion once dependencies are installed cleanly.
