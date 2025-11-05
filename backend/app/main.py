from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import ORJSONResponse
import pandas as pd
from .services.anomaly import run_isolation_forest
from .services.schemas import DetectionConfig, DetectionResult
import io


app = FastAPI(default_response_class=ORJSONResponse, title="MockHack Anomaly API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/detect", response_model=DetectionResult)
async def detect(
    file: UploadFile = File(...),
    contamination: float = 0.05,
    random_state: int | None = 42,
):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    try:
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode("utf-8")))
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}")

    config = DetectionConfig(contamination=contamination, random_state=random_state)
    result = run_isolation_forest(df, config)
    return result


