# Campus Health Radar

UMBC-first student project. The first endpoint returns fictional campus data.

## Run the backend

From the project folder on macOS or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

Open http://127.0.0.1:8000/api/summary for the sample response or
http://127.0.0.1:8000/docs to try the endpoint interactively.
