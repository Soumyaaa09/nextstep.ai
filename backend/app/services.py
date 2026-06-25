from datetime import datetime, timezone

from .schemas import (
    CareerPrediction,
    DashboardResponse,
    ResumeAnalysis,
    RoadmapWeek,
    SkillGapReport,
    UserProfile,
)


def get_dashboard_snapshot() -> DashboardResponse:
    return DashboardResponse(
        user=UserProfile(
            full_name="Aarav Mehta",
            email="aarav@example.com",
            college="National Institute of Technology",
            course="B.Tech CSE",
            semester="8",
        ),
        total_resume_analyses=14,
        career_readiness_score=84,
        recommended_career_path="Cloud Engineer",
        analysis=ResumeAnalysis(
            ats_score=78,
            strengths=["Clear education section", "Strong frontend keywords", "Relevant internship experience"],
            weaknesses=["Missing GitHub link", "Weak project impact statements", "Low cloud keyword density"],
            suggestions=["Add measurable outcomes", "Include certifications", "Highlight deployment work"],
            extracted_sections=["Skills", "Education", "Experience", "Certifications", "Projects", "Achievements"],
        ),
        skill_gap=SkillGapReport(
            match_score=85,
            matched_skills=["React", "JavaScript", "Python"],
            missing_skills=["Docker", "Kubernetes", "CI/CD"],
            gap_percentage=15,
        ),
        roadmap=[
            RoadmapWeek(week=1, topic="Git & GitHub", milestone="Push portfolio-quality repos", resource="Pro Git"),
            RoadmapWeek(week=2, topic="REST APIs", milestone="Build one FastAPI project", resource="FastAPI docs"),
            RoadmapWeek(week=3, topic="Docker", milestone="Containerize app locally", resource="Docker getting started"),
            RoadmapWeek(week=4, topic="Kubernetes", milestone="Understand pods and deployments", resource="Kubernetes basics"),
            RoadmapWeek(week=5, topic="CI/CD", milestone="Automate build and tests", resource="GitHub Actions docs"),
            RoadmapWeek(week=6, topic="AWS Deployment", milestone="Deploy a cloud-ready app", resource="AWS skill builder"),
        ],
        career_predictions=[
            CareerPrediction(role="Cloud Engineer", confidence=85),
            CareerPrediction(role="Frontend Developer", confidence=78),
            CareerPrediction(role="Backend Developer", confidence=70),
            CareerPrediction(role="Data Analyst", confidence=65),
        ],
        last_updated=datetime.now(timezone.utc),
    )
