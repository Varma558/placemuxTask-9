from typing import Any

from pydantic import BaseModel, Field


class ResponseSignal(BaseModel):
    isCorrect: bool
    skillTag: str | None = None


class NextItemRequest(BaseModel):
    sessionId: int | str
    currentDifficulty: str = "MEDIUM"
    responses: list[ResponseSignal] = []


class NextItemResponse(BaseModel):
    difficulty: str
    theta: float
    reason: str


class ProctoringRequest(BaseModel):
    imageBase64: str | None = None
    signals: dict[str, Any] = {}


class ProctoringResponse(BaseModel):
    eventType: str
    confidenceScore: float = Field(ge=0, le=1)
    faceCount: int = 0
    objects: list[str] = []


class RecommendationRequest(BaseModel):
    skills: dict[str, float]


class RecommendationItem(BaseModel):
    roleName: str
    matchScore: float


class RecommendationResponse(BaseModel):
    recommendations: list[RecommendationItem]
