from fastapi import APIRouter

from models.schemas import ProctoringRequest, ProctoringResponse
from services.face_detection import analyze_frame, classify_event

router = APIRouter()


@router.post("/analyze", response_model=ProctoringResponse)
def analyze(payload: ProctoringRequest):
    result = analyze_frame(payload.imageBase64)
    face_count = result["face_count"]
    objects = result["objects"]
    is_obstructed = result["is_obstructed"]
    event_type, confidence = classify_event(face_count, objects, is_obstructed)
    return {"eventType": event_type, "confidenceScore": confidence, "faceCount": face_count, "objects": objects}
