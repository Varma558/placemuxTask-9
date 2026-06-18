from fastapi import APIRouter

from models.schemas import NextItemRequest, NextItemResponse
from services.cat_engine import next_difficulty

router = APIRouter()


@router.post("/next-item", response_model=NextItemResponse)
def next_item(payload: NextItemRequest):
    difficulty, theta = next_difficulty(payload.currentDifficulty, payload.responses)
    return {"difficulty": difficulty, "theta": theta, "reason": "lightweight_cat_last_response"}
