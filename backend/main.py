from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Campus Health Radar")

BASE_REPORT_COUNT = 24
simulated_reports = []


class SymptomReport(BaseModel):
    symptom: str = Field(min_length=1, max_length=50)
    severity: str
    campus_area: str = Field(min_length=1, max_length=80)


@app.get("/api/summary")
def get_summary():
    return {
        "campus": "UMBC",
        "data_source": "simulated",
        "period_days": 7,
        "report_count": BASE_REPORT_COUNT + len(simulated_reports),
    }


@app.post("/api/reports")
def create_report(report: SymptomReport):
    simulated_reports.append(report.model_dump())

    return {
        "message": "Simulated report submitted successfully",
        "report_count": BASE_REPORT_COUNT + len(simulated_reports),
    }