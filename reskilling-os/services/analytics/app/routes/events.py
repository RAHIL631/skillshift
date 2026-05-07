from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid

router = APIRouter()


class AnalyticsEvent(BaseModel):
    event_id: str = None
    event_type: str  # assessment_completed, path_started, cert_issued, job_match, login
    worker_id: str
    service_source: str
    payload: dict = {}
    timestamp: datetime = None


class EventResponse(BaseModel):
    event_id: str
    status: str
    message: str


EVENT_STORE: List[AnalyticsEvent] = []


@router.post("/track", response_model=EventResponse)
async def track_event(payload: AnalyticsEvent):
    """Track a platform analytics event."""
    payload.event_id = str(uuid.uuid4())
    payload.timestamp = datetime.utcnow()
    EVENT_STORE.append(payload)
    return EventResponse(
        event_id=payload.event_id,
        status="recorded",
        message=f"Event '{payload.event_type}' recorded successfully.",
    )


@router.get("/", response_model=List[AnalyticsEvent])
async def list_events(
    worker_id: Optional[str] = None,
    event_type: Optional[str] = None,
):
    """List all tracked analytics events."""
    results = EVENT_STORE
    if worker_id:
        results = [e for e in results if e.worker_id == worker_id]
    if event_type:
        results = [e for e in results if e.event_type == event_type]
    return results
