import logging
import os
from datetime import datetime
from shared.utils.kafka_producer import KafkaEventProducer
from shared.kafka-schemas.events import (
    PathGeneratedEvent, PathGeneratedPayload,
    PathStepCompletedEvent, PathStepPayload
)

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
producer = KafkaEventProducer(KAFKA_BOOTSTRAP_SERVERS, "path-generator")

async def publish_path_generated(
    user_id: Any,
    path_id: Any,
    title: str,
    from_role: str,
    to_role: str,
    weeks: int,
    steps: int
):
    payload = PathGeneratedPayload(
        user_id=user_id,
        path_id=path_id,
        title=title,
        from_role=from_role,
        to_role=to_role,
        estimated_weeks=weeks,
        total_steps=steps
    )
    
    event = PathGeneratedEvent(payload=payload)
    await producer.publish(event)

async def publish_path_step_completed(
    user_id: Any,
    path_id: Any,
    step_id: int,
    step_title: str,
    step_type: str
):
    payload = PathStepPayload(
        user_id=user_id,
        path_id=path_id,
        step_id=step_id,
        step_title=step_title,
        step_type=step_type,
        completed_at=datetime.utcnow()
    )
    
    event = PathStepCompletedEvent(payload=payload)
    await producer.publish(event)
