from fastapi import APIRouter

from models.schemas import RecommendationRequest, RecommendationResponse
from services.recommendation_engine import rank_roles

router = APIRouter()


@router.post("/rank", response_model=RecommendationResponse)
def rank(payload: RecommendationRequest):
    return {"recommendations": rank_roles(payload.skills)}
