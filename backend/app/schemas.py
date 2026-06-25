from datetime import datetime
from typing import List

from pydantic import BaseModel, EmailStr, Field


class UserProfile(BaseModel):
    full_name: str
    email: EmailStr
    college: str
    course: str
    semester: str


class ResumeAnalysis(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]
    extracted_sections: List[str]


class SkillGapReport(BaseModel):
    match_score: int = Field(..., ge=0, le=100)
    matched_skills: List[str]
    missing_skills: List[str]
    gap_percentage: int = Field(..., ge=0, le=100)


class RoadmapWeek(BaseModel):
    week: int
    topic: str
    milestone: str
    resource: str


class CareerPrediction(BaseModel):
    role: str
    confidence: int = Field(..., ge=0, le=100)


class DashboardResponse(BaseModel):
    user: UserProfile
    total_resume_analyses: int
    career_readiness_score: int
    recommended_career_path: str
    analysis: ResumeAnalysis
    skill_gap: SkillGapReport
    roadmap: List[RoadmapWeek]
    career_predictions: List[CareerPrediction]
    last_updated: datetime
