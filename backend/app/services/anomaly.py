from __future__ import annotations

from dataclasses import dataclass
from typing import List
import pandas as pd
from sklearn.ensemble import IsolationForest

from .schemas import DetectionConfig, DetectionResult, AnomalyRow, SummaryStats


def _select_numeric_features(df: pd.DataFrame) -> pd.DataFrame:
    numeric_df = df.select_dtypes(include=["number"]).copy()
    # Drop all-null columns if any
    numeric_df = numeric_df.dropna(axis=1, how="all")
    return numeric_df


def run_isolation_forest(df: pd.DataFrame, config: DetectionConfig) -> DetectionResult:
    numeric_df = _select_numeric_features(df)
    if numeric_df.shape[1] == 0:
        raise ValueError("Dataset has no numeric columns to analyze")

    # Fill remaining NaNs with column medians to allow model fit
    filled = numeric_df.fillna(numeric_df.median(numeric_only=True))

    model = IsolationForest(
        contamination=config.contamination,
        random_state=config.random_state,
        n_jobs=-1,
    )
    model.fit(filled)

    predictions = model.predict(filled)  # 1 for normal, -1 for anomaly
    scores = model.decision_function(filled)

    anomalies: List[AnomalyRow] = []
    for idx, (pred, score) in enumerate(zip(predictions, scores)):
        if pred == -1:
            row_dict = df.iloc[idx].to_dict()
            anomalies.append(
                AnomalyRow(index=int(idx), score=float(score), row=row_dict)
            )

    num_rows = len(df)
    num_anomalies = len(anomalies)
    summary = SummaryStats(
        rows=num_rows,
        features=int(filled.shape[1]),
        anomalies=num_anomalies,
        anomaly_rate=(num_anomalies / num_rows) if num_rows else 0.0,
    )

    return DetectionResult(
        summary=summary,
        anomalies=anomalies,
        feature_columns=list(filled.columns),
    )


