from fastapi import FastAPI
from pydantic import BaseModel
from tasks import (
    calculate_monthly_roi,
    generate_heavy_report,
    analyze_property_viability,
    celery_app,
)

app = FastAPI(
    title="Estate Flow: Mandeville Real Estate Engine",
    description=(
        "Automated property analysis and ROI tracking for investment viability "
        "across Manchester, Jamaica. Powered by asynchronous Celery workers and "
        "a PostgreSQL data store."
    ),
    version="1.0.0",
)


# ── Request Schemas ────────────────────────────────────────────────────────────

class ReportRequest(BaseModel):
    user_id: int
    report_type: str

class PayoutRequest(BaseModel):
    rental_income: float

class AnalysisRequest(BaseModel):
    neighborhood: str
    price: float


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"], summary="System Status")
def read_root():
    return {
        "status": "System Online",
        "mode": "Dockerized",
        "project": "Estate Flow – Mandeville, Jamaica",
    }


# ── Reports ────────────────────────────────────────────────────────────────────

@app.post(
    "/generate-report/",
    tags=["Reports"],
    summary="Queue a Heavy Property Report",
)
async def trigger_report(request: ReportRequest):
    """
    Sends a long-running report task to the Redis queue.
    The Celery worker picks it up asynchronously — the API responds instantly.
    Poll `/check-status/{task_id}` to see when it finishes.
    """
    task = generate_heavy_report.delay(request.user_id, request.report_type)
    return {
        "message": "Task queued successfully",
        "task_id": task.id,
        "status": "Processing",
    }


# ── Payouts ────────────────────────────────────────────────────────────────────

@app.post(
    "/payouts/{property_id}",
    tags=["Payouts"],
    summary="Calculate Monthly ROI for a Property",
)
async def trigger_payout(property_id: int, request: PayoutRequest):
    """
    Triggers an ROI calculation for all co-owners of `property_id`.
    Each owner's payout is proportional to their share percentage.
    """
    task = calculate_monthly_roi.delay(property_id, request.rental_income)
    return {
        "message": "ROI calculation initiated",
        "task_id": task.id,
    }


# ── Town Analysis ──────────────────────────────────────────────────────────────

@app.post(
    "/analyze/{property_id}",
    tags=["Town Analysis"],
    summary="Check Property Viability in Mandeville",
)
async def analyze_property(property_id: int, request: AnalysisRequest):
    """
    Scores a property based on its Mandeville neighborhood and asking price.
    Premium areas (Ingleside, Marshalls Pen, Cedar Grove) receive higher
    multipliers. Cheaper properties in good areas score highest overall.

    Returns a task ID — poll `/check-status/{task_id}` for the score.
    """
    task = analyze_property_viability.delay(
        property_id, request.neighborhood, request.price
    )
    return {
        "message": "Analysis started",
        "task_id": task.id,
        "neighborhood": request.neighborhood,
    }


# ── Task Status ────────────────────────────────────────────────────────────────

@app.get(
    "/check-status/{task_id}",
    tags=["Health"],
    summary="Poll a Background Task",
)
async def get_status(task_id: str):
    """
    Universal status checker for any queued Celery task.
    Returns `result` once the task is complete, `null` while still processing.
    """
    result = celery_app.AsyncResult(task_id)
    return {
        "task_id": task_id,
        "status": result.status,
        "result": result.result if result.ready() else None,
    }
