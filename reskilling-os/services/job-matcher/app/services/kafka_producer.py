import os
import json
from confluent_kafka import Producer

# Read Kafka configuration from environment variables
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_JOB_MATCH_FOUND = os.getenv("KAFKA_TOPIC_JOB_MATCH_FOUND", "job.match.found")

# Initialize producer globally to allow connection reuse
try:
    _producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
except Exception as e:
    print(f"Warning: Failed to initialize Kafka producer for Job Matcher: {e}")
    _producer = None

def _delivery_report(err, msg):
    """Callback triggered on successful/failed delivery by confluent_kafka."""
    if err is not None:
        print(f"Kafka message delivery failed: {err}")
    else:
        # Avoid noisy logging for high-volume matches
        pass

async def publish_job_match_found(worker_id: str, job_id: str, match_score: float) -> None:
    """
    Publishes an event declaring a new high-quality match was found, potentially
    triggering an email notification via a downstream notifications service.
    """
    if not _producer:
        return

    event = {
        "event_type": "job.match.found",
        "worker_id": str(worker_id),
        "job_id": str(job_id),
        "match_score": match_score
    }

    try:
        _producer.produce(
            topic=TOPIC_JOB_MATCH_FOUND,
            key=str(worker_id).encode("utf-8"),
            value=json.dumps(event).encode("utf-8"),
            callback=_delivery_report
        )
        _producer.poll(0)
    except Exception as e:
        print(f"Error producing job match event to Kafka: {e}")
