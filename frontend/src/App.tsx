import React, { useMemo, useState } from 'react'
import axios from 'axios'

type Summary = {
  rows: number
  features: number
  anomalies: number
  anomaly_rate: number
}

type AnomalyRow = {
  index: number
  score: number
  row: Record<string, any>
}

type DetectionResult = {
  summary: Summary
  anomalies: AnomalyRow[]
  feature_columns: string[]
}

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await axios.post<DetectionResult>('/detect?contamination=0.05', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setResult(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || e.message)
    } finally {
      setLoading(false)
    }
  }

  const csvHeaders = useMemo(() => {
    if (!result || result.anomalies.length === 0) return [] as string[]
    return Object.keys(result.anomalies[0].row)
  }, [result])

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>Bank Anomaly Detector</h1>
      <p>Upload a CSV of bank transactions. We'll detect anomalies using IsolationForest.</p>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
        <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button disabled={!file || loading} onClick={handleUpload}>
          {loading ? 'Analyzing…' : 'Run Detection'}
        </button>
        <a href="/samples/bank_small.csv" download>Download sample CSV</a>
      </div>

      {error && (
        <div style={{ color: 'white', background: '#c0392b', padding: 12, borderRadius: 6, marginBottom: 16 }}>
          {String(error)}
        </div>
      )}

      {result && (
        <div>
          <h2>Summary</h2>
          <ul>
            <li><strong>Rows</strong>: {result.summary.rows}</li>
            <li><strong>Features</strong>: {result.summary.features}</li>
            <li><strong>Anomalies</strong>: {result.summary.anomalies}</li>
            <li><strong>Anomaly rate</strong>: {(result.summary.anomaly_rate * 100).toFixed(2)}%</li>
          </ul>

          <h2>Anomaly Records</h2>
          {result.anomalies.length === 0 ? (
            <p>No anomalies detected.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8 }}>#</th>
                    <th style={{ borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8 }}>score</th>
                    {csvHeaders.map((h) => (
                      <th key={h} style={{ borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.anomalies.map((a) => (
                    <tr key={a.index}>
                      <td style={{ borderBottom: '1px solid #f0f0f0', padding: 8 }}>{a.index}</td>
                      <td style={{ borderBottom: '1px solid #f0f0f0', padding: 8 }}>{a.score.toFixed(4)}</td>
                      {csvHeaders.map((h) => (
                        <td key={h} style={{ borderBottom: '1px solid #f0f0f0', padding: 8 }}>{String(a.row[h])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}


