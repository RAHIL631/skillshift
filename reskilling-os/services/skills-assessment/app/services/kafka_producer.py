"""
Kafka publisher for broadcasting assessment completion events to downstream microservices.
"""
import os
import json
from datetime import datetime
from confluent_kafka import Producer

# Read Kafka configuration from environment variables
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_ASSESSMENT_COMPLETED = os.getenv("KAFKA_TOPIC_ASSESSMENT_COMPLETED", "skill.assessment.completed")

# Initialize producer globally to allow connection reuse
try:
    _producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
except Exception as e:
    # Handle environment where Kafka might not be reachable during fast local dev
    print(f"Warning: Failed to initialize Kafka producer: {e}")
    _producer = None

def _delivery_report(err, msg):
    """Callback triggered on successful/failed delivery by confluent_kafka."""
    if err is not None:
        print(f"Kafka message delivery failed: {err}")
    else:
        print(f"Kafka message delivered to {msg.topic()} [{msg.partition()}]")

async def publish_assessment_completed(user_id: str, assessment_id: str, skill_profile: dict) -> None:
    """
    Publishes a completion event to the configured Kafka topic.
    
    Args:
        user_id: The UUID string of the User who completed the test.
        assessment_id: The UUID string of the assessment they finished.
        skill_profile: The updated SkillProfile dict object.
    """
    if not _producer:
        print("Kafka producer not configured, skipping event publish.")
        return

    event = {
        "event_type": "skill.assessment.completed",
        "user_id": str(user_id),
        "assessment_id": str(assessment_id),
        "timestamp": datetime.utcnow().isoformat(),
        "skill_profile": skill_profile
    }

    try:
        # Publish asynchronously through confluent_kafka background thread
        _producer.produce(
            topic=TOPIC_ASSESSMENT_COMPLETED,
            key=str(user_id).encode("utf-8"), # Route user updates to same partition
            value=json.dumps(event).encode("utf-8"),
            callback=_delivery_report
        )
        # We don't block heavily on flush here as it's an async operation loop handled by Kafka
        _producer.poll(0)
    except Exception as e:
        print(f"Error producing to Kafka: {e}")
