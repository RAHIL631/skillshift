import logging
import os
from datetime import datetime
from shared.utils.kafka_producer import KafkaEventProducer
from shared.kafka-schemas.events import (
    JobMatchFoundEvent, JobMatchPayload,
    ApplicationStatusChangedEvent, ApplicationStatusPayload
)

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
producer = KafkaEventProducer(KAFKA_BOOTSTRAP_SERVERS, "job-matcher")

async def publish_job_match_found(
    worker_id: Any,
    job_id: Any,
    score: float,
    employer: str,
    title: str
):
    payload = JobMatchPayload(
        worker_id=worker_id,
        job_id=job_id,
        match_score=score,
        employer_name=employer,
        job_title=title
    )
    
    event = JobMatchFoundEvent(payload=payload)
    await producer.publish(event)

async def publish_application_status_changed(
    app_id: Any,
    job_id: Any,
    worker_id: Any,
    old_status: str,
    new_status: str
):
    payload = ApplicationStatusPayload(
        application_id=app_id,
        job_id=job_id,
        worker_id=worker_id,
        old_status=old_status,
        new_status=new_status,
        updated_at=datetime.utcnow()
    )
    
    event = ApplicationStatusChangedEvent(payload=payload)
    await producer.publish(event)
