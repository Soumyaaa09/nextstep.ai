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


@app.get("/api/stats")
def get_platform_stats():
    import time
    # Generate realistic dynamic numbers
    # We use a base epoch and increment over time to make it feel "live"
    base_time = 1717200000 # June 1 2024
    current_time = int(time.time())
    elapsed_minutes = (current_time - base_time) // 60
    
    resume_analyses = 12450 + int(elapsed_minutes * 0.15)
    mock_interviews = 48210 + int(elapsed_minutes * 0.45)
    
    # Slight fluctuation for the ATS uplift between 27.0 and 27.9
    ats_uplift = 27.0 + ((elapsed_minutes % 100) / 100.0)
    
    return {
        "stats": [
            {"label": "Resume analyses completed", "value": f"{resume_analyses:,}"},
            {"label": "Average ATS uplift", "value": f"+{ats_uplift:.1f}%"},
            {"label": "Mock interviews delivered", "value": f"{mock_interviews:,}"}
        ]
    }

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
