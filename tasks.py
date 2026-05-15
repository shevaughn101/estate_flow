import os
import time
from decimal import Decimal

from celery import Celery
from celery.schedules import crontab
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from models import OwnershipShare

# ── Config ─────────────────────────────────────────────────────────────────────

redis_url = os.getenv("CELERY_BROKER_URL", "redis://redis:6379/0")
DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://user:password@db:5432/estate_flow"
)

# ── Celery App ─────────────────────────────────────────────────────────────────

celery_app = Celery("worker", broker=redis_url, backend=redis_url)

celery_app.conf.beat_schedule = {
    "calculate-roi-every-midnight": {
        "task": "tasks.calculate_monthly_roi",
        "schedule": crontab(minute=0, hour=0),
    },
}
celery_app.conf.timezone = "UTC"

engine = create_engine(DATABASE_URL, future=True)


# ── Helpers ────────────────────────────────────────────────────────────────────

# Mandeville-specific neighborhood weights.
# Higher multiplier = more desirable area for investment.
NEIGHBORHOOD_WEIGHTS: dict[str, float] = {
    "Ingleside": 1.5,
    "Marshalls Pen": 1.3,
    "Cedar Grove": 1.2,
    "Mandeville Town Centre": 1.1,
    "Knockpatrick": 1.05,
    "Greenvale": 1.0,
}

# Price thresholds (USD) for bonus scoring.
PRICE_THRESHOLD_HIGH_BONUS = 150_000   # +25 pts — great value
PRICE_THRESHOLD_MID_BONUS  = 200_000   # +20 pts — solid value
PRICE_THRESHOLD_LOW_BONUS  = 300_000   # +10 pts — acceptable value


def calculate_desirability_score(neighborhood: str, price: float) -> float:
    """
    Returns a desirability score (0–100 range, may exceed 100 for premium combos).

    Logic:
      - Base score starts at 50.
      - A neighborhood multiplier is applied (known areas score higher).
      - A price bonus rewards underpriced properties in good areas.
    """
    base_score = 50.0
    multiplier = NEIGHBORHOOD_WEIGHTS.get(neighborhood, 1.0)

    if price < PRICE_THRESHOLD_HIGH_BONUS:
        base_score += 25
    elif price < PRICE_THRESHOLD_MID_BONUS:
        base_score += 20
    elif price < PRICE_THRESHOLD_LOW_BONUS:
        base_score += 10

    return round(base_score * multiplier, 2)


# ── Tasks ──────────────────────────────────────────────────────────────────────

@celery_app.task(name="tasks.generate_heavy_report")
def generate_heavy_report(user_id: int, report_type: str):
    """Simulates a long-running PDF/Excel report generation."""
    print(f"[generate_heavy_report] Starting {report_type!r} for user {user_id}")
    time.sleep(10)
    print(f"[generate_heavy_report] Report complete for user {user_id}")
    return {"status": "Completed", "user_id": user_id, "type": report_type}


@celery_app.task(name="tasks.calculate_monthly_roi")
def calculate_monthly_roi(property_id: int, total_income: float):
    """
    Distributes rental income across all co-owners of `property_id`
    proportional to their `share_percentage` stored in `ownership_shares`.
    """
    with Session(engine) as session:
        stmt = select(OwnershipShare).where(
            OwnershipShare.property_id == property_id
        )
        shares = session.execute(stmt).scalars().all()

        results = []
        for share in shares:
            payout = (
                Decimal(str(share.share_percentage)) / Decimal("100")
            ) * Decimal(str(total_income))

            results.append({
                "user_id": share.user_id,
                "payout": float(payout),
            })
            print(
                f"[calculate_monthly_roi] "
                f"User {share.user_id} earns ${payout:.2f} "
                f"from Property {property_id}"
            )

        return results


@celery_app.task(name="tasks.analyze_property_viability")
def analyze_property_viability(
    property_id: int, neighborhood: str, price: float
):
    """
    Scores a Mandeville property for investment viability.

    The score factors in:
      - Which neighborhood the property is in (area desirability weight).
      - The asking price (cheaper = higher base bonus).

    In production this score would be written back to
    `properties.score` via an UPDATE statement.
    """
    score = calculate_desirability_score(neighborhood, price)

    print(
        f"[analyze_property_viability] "
        f"Property {property_id} | {neighborhood} | "
        f"${price:,.2f} → Score: {score}"
    )

    return {
        "property_id": property_id,
        "neighborhood": neighborhood,
        "price": price,
        "desirability_score": score,
        "verdict": (
            "Strong Buy"   if score >= 90 else
            "Buy"          if score >= 70 else
            "Hold"         if score >= 55 else
            "Under Review"
        ),
    }
