from __future__ import annotations

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class DetectionConfig(BaseModel):
    contamination: float = Field(0.05, ge=0.0, le=0.5)
    random_state: Optional[int] = 42


class SummaryStats(BaseModel):
    rows: int
    features: int
    anomalies: int
    anomaly_rate: float


class AnomalyRow(BaseModel):
    index: int
    score: float
    row: Dict[str, Any]


class DetectionResult(BaseModel):
    summary: SummaryStats
    anomalies: List[AnomalyRow]
    feature_columns: List[str]


