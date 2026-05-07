import logging
import os
from typing import Dict, Any
from shared.utils.kafka_producer import KafkaEventProducer
from shared.kafka-schemas.events import SkillAssessmentCompletedEvent, SkillAssessmentPayload

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
producer = KafkaEventProducer(KAFKA_BOOTSTRAP_SERVERS, "skills-assessment")

async def publish_assessment_completed(
    user_id: Any,
    assessment_id: Any,
    title: str,
    overall_score: float,
    skill_scores: Dict[str, float],
    profile_snapshot: Dict[str, Any],
    time_spent: int
):
    payload = SkillAssessmentPayload(
        user_id=user_id,
        assessment_id=assessment_id,
        assessment_title=title,
        overall_score=overall_score,
        skill_scores=skill_scores,
        skill_profile_snapshot=profile_snapshot,
        time_spent_seconds=time_spent
    )
    
    event = SkillAssessmentCompletedEvent(payload=payload)
    
    try:
        await producer.publish(event)
        logger.info(f"Published skill.assessment.completed for user {user_id}")
    except Exception as e:
        logger.error(f"Failed to publish skill.assessment.completed: {str(e)}")
        # In a real app, we might handle this with an outbox pattern or local retry
