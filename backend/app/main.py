from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .services import get_dashboard_snapshot

app = FastAPI(
    title="NextStep AI API",
    description="Backend scaffold for the NextStep AI career development platform.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/dashboard")
def get_dashboard():
    return get_dashboard_snapshot()


@app.get("/api/modules")
def list_modules() -> dict[str, list[str]]:
    return {
        "modules": [
            "authentication",
            "dashboard",
            "resume_upload",
            "ats_analyzer",
            "skill_gap_analyzer",
            "learning_roadmap",
            "career_predictor",
            "mock_interview",
            "internship_recommendations",
            "skill_tracker",
            "linkedin_analyzer",
            "github_analyzer",
            "admin_panel",
        ]
    }
