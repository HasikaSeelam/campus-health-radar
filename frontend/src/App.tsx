import { useEffect, useState } from 'react'

type CampusSummary = {
  campus: string
  data_source: string
  period_days: number
  report_count: number
}

function App() {
  const [summary, setSummary] = useState<CampusSummary | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/summary')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Could not load the summary')
        }

        return response.json()
      })
      .then((data: CampusSummary) => {
        setSummary(data)
      })
      .catch(() => {
        setError(true)
      })
  }, [])

  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        overflow: 'auto',
        padding: '24px',
        background: '#0b1626',
        color: '#eef8ff',
        textAlign: 'center',
        fontFamily: 'system-ui',
      }}
    >
      <section>
        <p style={{ color: '#9fe9dd' }}>UMBC demo</p>
        <h1>Campus Health Radar</h1>

        <div
          style={{
            width: '140px',
            height: '140px',
            margin: '24px auto',
            display: 'grid',
            placeItems: 'center',
            border: '2px solid #54e0ce',
            borderRadius: '50%',
            boxShadow: '0 0 30px #54e0ce33',
            color: '#54e0ce',
            fontSize: '52px',
            fontWeight: 700,
          }}
        >
          {summary?.report_count ?? '—'}
        </div>

        <p role="status">
          {error
            ? 'Could not load the summary. Check that FastAPI is running.'
            : summary
              ? `Simulated reports in the last ${summary.period_days} days`
              : 'Loading campus summary…'}
        </p>
      </section>
    </main>
  )
}

export default App