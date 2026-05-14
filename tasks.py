import os
import time
from decimal import Decimal

from celery import Celery
from celery.schedules import crontab
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from models import OwnershipShare

# Get the Redis URL from the Environment Variable
redis_url = os.getenv("CELERY_BROKER_URL", "redis://redis:6379/0")
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db:5432/estate_flow")

# Initialize Celery
celery_app = Celery("worker", broker=redis_url, backend=redis_url)
celery_app.conf.beat_schedule = {
    "calculate-roi-every-midnight": {
        "task": "tasks.calculate_monthly_roi",
        "schedule": crontab(minute=0, hour=0),
    },
}
celery_app.conf.timezone = "UTC"

engine = create_engine(DATABASE_URL, future=True)

@celery_app.task(name="generate_heavy_report")
def generate_heavy_report(user_id: int, report_type: str):
    print(f"--- Starting report for user {user_id} ---")
    # Simulate a heavy task
    time.sleep(10)
    print(f"--- Report {report_type} Complete! ---")
    return {"status": "Completed", "user_id": user_id, "type": report_type}

@celery_app.task(name="calculate_monthly_roi")
def calculate_monthly_roi(property_id: int, total_income: float):
    with Session(engine) as session:
        stmt = select(OwnershipShare).where(OwnershipShare.property_id == property_id)
        shares = session.execute(stmt).scalars().all()

        results = []
        for share in shares:
            payout = (Decimal(str(share.share_percentage)) / Decimal("100")) * Decimal(str(total_income))
            results.append({
                "user_id": share.user_id,
                "payout": float(payout),
            })
            print(f"User {share.user_id} earned ${payout} from Property {property_id}")

        return results
