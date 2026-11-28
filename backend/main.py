from collections import Counter

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Campus Health Radar")

BASE_REPORT_COUNT = 24
simulated_reports = []

BASE_SYMPTOMS = {
    "Cough": 8,
    "Headache": 6,
    "Sore throat": 5,
    "Fatigue": 3,
    "Fever": 2,
}

BASE_SEVERITIES = {
    "Mild": 14,
    "Moderate": 8,
    "Severe": 2,
}

BASE_AREAS = {
    "Library": 7,
    "Academic buildings": 6,
    "Residential area": 5,
    "Dining area": 3,
    "Recreation area": 2,
    "Other campus area": 1,
}


class SymptomReport(BaseModel):
    symptom: str = Field(min_length=1, max_length=50)
    severity: str
    campus_area: str = Field(min_length=1, max_length=80)


def create_breakdown(base_counts: dict, field_name: str):
    counts = Counter(base_counts)

    for report in simulated_reports:
        counts[report[field_name]] += 1

    return [
        {"label": label, "count": count}
        for label, count in counts.most_common()
    ]


@app.get("/api/summary")
def get_summary():
    return {
        "campus": "UMBC",
        "data_source": "simulated",
        "period_days": 7,
        "report_count": BASE_REPORT_COUNT + len(simulated_reports),
    }


@app.get("/api/trends")
def get_trends():
    return {
        "symptoms": create_breakdown(BASE_SYMPTOMS, "symptom"),
        "severities": create_breakdown(BASE_SEVERITIES, "severity"),
        "areas": create_breakdown(BASE_AREAS, "campus_area"),
    }


@app.post("/api/reports")
def create_report(report: SymptomReport):
    simulated_reports.append(report.model_dump())

    return {
        "message": "Simulated report submitted successfully",
        "report_count": BASE_REPORT_COUNT + len(simulated_reports),
    }