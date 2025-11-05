# MockHack - Bank Anomaly Detector

A fullstack hackathon-ready app that ingests bank transaction datasets (CSV), detects anomalies, and reports them with interactive visualizations.

## Stack
- Backend: FastAPI (Python), scikit-learn (IsolationForest), pandas
- Frontend: React + TypeScript (Vite)

## Dev Quickstart

1. Backend
   - Create a venv and install deps:
     ```bash
     cd backend
     python3 -m venv .venv
     source .venv/bin/activate
     pip install -r requirements.txt
     uvicorn app.main:app --reload --port 8000
     ```

2. Frontend
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open the UI (default): http://localhost:5173

## Features
- CSV upload for bank data
- Configurable anomaly detection (IsolationForest)
- Summary stats and anomaly report
- Downloadable results

## Dataset Expectations
- CSV with numeric columns for detection; non-numeric columns are ignored for model input but returned in report.
- Example in `samples/bank_small.csv`.

## Scripts
- Backend dev: `uvicorn app.main:app --reload --port 8000`
- Frontend dev: `npm run dev`


