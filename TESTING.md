# Testing Guide

## Quick Start

### 1. Start Backend Server
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

### 2. Start Frontend Server (in a new terminal)
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### 3. Test the Application

#### Option A: Using the Web UI (Recommended)
1. Open your browser: http://localhost:5173
2. Click "Download sample CSV" to get the sample dataset
3. Click "Choose File" and select `samples/bank_small.csv`
4. Click "Run Detection"
5. View the results:
   - Summary statistics (rows, features, anomalies, anomaly rate)
   - Table of detected anomalies with scores

#### Option B: Test Backend API Directly

**Health Check:**
```bash
curl http://localhost:8000/health
```
Expected: `{"status":"ok"}`

**Upload and Detect Anomalies:**
```bash
curl -X POST "http://localhost:8000/detect?contamination=0.05" \
  -F "file=@samples/bank_small.csv"
```

This will return JSON with:
- `summary`: Total rows, features, anomalies count, anomaly rate
- `anomalies`: Array of detected anomalies with scores and row data
- `feature_columns`: List of numeric columns used for detection

**Example Response:**
```json
{
  "summary": {
    "rows": 8,
    "features": 4,
    "anomalies": 2,
    "anomaly_rate": 0.25
  },
  "anomalies": [
    {
      "index": 1,
      "score": -0.1234,
      "row": {
        "amount": 9999.9,
        "balance": 200,
        "age": 22,
        "merchant_id": 205
      }
    }
  ],
  "feature_columns": ["amount", "balance", "age", "merchant_id"]
}
```

## Understanding the Results

- **Contamination**: The expected proportion of anomalies (default: 0.05 = 5%)
- **Anomaly Score**: Lower (more negative) scores indicate more anomalous behavior
- **Features**: Only numeric columns are used for detection; other columns are preserved in results

## Troubleshooting

- **Backend not starting**: Check if port 8000 is already in use
- **Frontend not connecting**: Ensure backend is running on port 8000
- **No anomalies detected**: Try increasing `contamination` parameter (e.g., 0.1 or 0.2)
- **CSV parsing errors**: Ensure your CSV has numeric columns and is properly formatted

