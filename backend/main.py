from fastapi import FastAPI

app = FastAPI(title="Campus Health Radar")


@app.get("/api/summary")
def get_summary():
    """Return fictional report counts for the local prototype."""
    return {
        "campus": "UMBC",
        "data_source": "simulated",
        "period_days": 7,
        "report_count": 24,
    }
