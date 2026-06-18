from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.adaptive_testing import router as adaptive_router
from routes.proctoring import router as proctoring_router
from routes.recommendation import router as recommendation_router

app = FastAPI(title="PlaceMux AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(adaptive_router, prefix="/adaptive", tags=["adaptive-testing"])
app.include_router(proctoring_router, prefix="/proctoring", tags=["proctoring"])
app.include_router(recommendation_router, prefix="/recommendation", tags=["recommendation"])


@app.get("/health")
def health():
    return {"status": "ok", "service": "placemux-ai-service"}
