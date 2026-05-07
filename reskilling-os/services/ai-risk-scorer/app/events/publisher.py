import logging
import os
from datetime import datetime
from shared.utils.kafka_producer import KafkaEventProducer
from shared.kafka-schemas.events import RiskScoreCalculatedEvent, RiskScorePayload

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
producer = KafkaEventProducer(KAFKA_BOOTSTRAP_SERVERS, "ai-risk-scorer")

async def publish_risk_score_calculated(
    user_id: Any,
    role_name: str,
    risk_score: float,
    risk_level: str,
    missing_skills: list
):
    payload = RiskScorePayload(
        user_id=user_id,
        role_name=role_name,
        risk_score=risk_score,
        risk_level=risk_level,
        critical_skills_missing=missing_skills,
        computed_at=datetime.utcnow()
    )
    
    event = RiskScoreCalculatedEvent(payload=payload)
    
    try:
        await producer.publish(event)
        logger.info(f"Published risk.score.calculated for user {user_id}")
    except Exception as e:
        logger.error(f"Failed to publish risk.score.calculated: {str(e)}")
