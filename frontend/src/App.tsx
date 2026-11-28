import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Summary = {
  campus: string
  data_source: string
  period_days: number
  report_count: number
}

type ReportResponse = {
  message: string
  report_count: number
}

type TrendItem = {
  label: string
  count: number
}

type Trends = {
  symptoms: TrendItem[]
  severities: TrendItem[]
  areas: TrendItem[]
}

type TrendCardProps = {
  title: string
  description: string
  items: TrendItem[]
}

function TrendCard({ title, description, items }: TrendCardProps) {
  const largestCount = Math.max(...items.map((item) => item.count), 1)

  return (
    <article className="trend-card">
      <h3>{title}</h3>
      <p>{description}</p>

      <div className="trend-list">
        {items.map((item) => (
          <div className="trend-item" key={item.label}>
            <div className="trend-item-heading">
              <span>{item.label}</span>
              <strong>{item.count}</strong>
            </div>

            <div className="trend-bar">
              <div
                className="trend-bar-fill"
                style={{ width: `${(item.count / largestCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

function App() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [trends, setTrends] = useState<Trends | null>(null)
  const [symptom, setSymptom] = useState('Cough')
  const [severity, setSeverity] = useState('Mild')
  const [campusArea, setCampusArea] = useState('Library')
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/summary').then((response) => response.json()),
      fetch('/api/trends').then((response) => response.json()),
    ])
      .then(([summaryData, trendsData]: [Summary, Trends]) => {
        setSummary(summaryData)
        setTrends(trendsData)
      })
      .catch(() =>
        setStatus('Could not connect to the Campus Health Radar server.'),
      )
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setStatus('')

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symptom,
          severity,
          campus_area: campusArea,
        }),
      })

      if (!response.ok) {
        throw new Error('Submission failed')
      }

      const data: ReportResponse = await response.json()
      const trendsResponse = await fetch('/api/trends')

      if (!trendsResponse.ok) {
        throw new Error('Could not refresh trends')
      }

      const updatedTrends: Trends = await trendsResponse.json()

      setSummary((currentSummary) =>
        currentSummary
          ? { ...currentSummary, report_count: data.report_count }
          : currentSummary,
      )
      setTrends(updatedTrends)
      setStatus('Your simulated report was submitted successfully.')
    } catch {
      setStatus('The report could not be submitted. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">UMBC DEMO · SIMULATED DATA</p>
        <h1>Campus Health Radar</h1>
        <p className="subtitle">
          A privacy-minded view of voluntary campus health trends.
        </p>
      </header>

      <section className="dashboard-grid">
        <article className="radar-card">
          <p className="card-label">Campus pulse</p>

          <div className="radar">
            <div className="radar-ring radar-ring-one" />
            <div className="radar-ring radar-ring-two" />
            <span>{summary?.report_count ?? '—'}</span>
          </div>

          <h2>Simulated reports</h2>
          <p>Submitted during the last {summary?.period_days ?? 7} days</p>
        </article>

        <article className="form-card">
          <p className="card-label">Anonymous demo report</p>
          <h2>How are you feeling?</h2>
          <p className="privacy-note">
            Do not enter names, student IDs, contact details, or private notes.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="symptom">Primary symptom</label>
            <select
              id="symptom"
              value={symptom}
              onChange={(event) => setSymptom(event.target.value)}
            >
              <option>Cough</option>
              <option>Fever</option>
              <option>Sore throat</option>
              <option>Headache</option>
              <option>Fatigue</option>
              <option>Stomach discomfort</option>
            </select>

            <label htmlFor="severity">Severity</label>
            <select
              id="severity"
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option>Mild</option>
              <option>Moderate</option>
              <option>Severe</option>
            </select>

            <label htmlFor="campus-area">General campus area</label>
            <select
              id="campus-area"
              value={campusArea}
              onChange={(event) => setCampusArea(event.target.value)}
            >
              <option>Library</option>
              <option>Academic buildings</option>
              <option>Residential area</option>
              <option>Dining area</option>
              <option>Recreation area</option>
              <option>Other campus area</option>
            </select>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit simulated report'}
            </button>
          </form>

          {status && <p className="status-message">{status}</p>}
        </article>
      </section>

      <section className="trends-section">
        <div className="section-heading">
          <div>
            <p className="card-label">Seven-day snapshot</p>
            <h2>Campus trends</h2>
          </div>

          <span className="simulation-badge">Simulated data</span>
        </div>

        <div className="trend-grid">
          <TrendCard
            title="Top symptoms"
            description="Most frequently selected symptoms"
            items={trends?.symptoms ?? []}
          />

          <TrendCard
            title="Severity"
            description="Self-reported symptom intensity"
            items={trends?.severities ?? []}
          />

          <TrendCard
            title="Campus areas"
            description="General areas represented in reports"
            items={trends?.areas ?? []}
          />
        </div>
      </section>

      <footer>
        Research prototype only · Not medical advice or an official UMBC service
      </footer>
    </main>
  )
}

export default App