import os
import json
import asyncio
from typing import Dict, Any
from confluent_kafka import Producer

# Read Kafka configuration from environment variables
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_PATH_GENERATED = os.getenv("KAFKA_TOPIC_PATH_GENERATED", "path.generated")

# Initialize producer globally to allow connection reuse
try:
    _producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
except Exception as e:
    print(f"Warning: Failed to initialize Kafka producer for Path Generator: {e}")
    _producer = None

def _delivery_report(err, msg):
    """Callback triggered on successful/failed delivery by confluent_kafka."""
    if err is not None:
        print(f"Kafka message delivery failed: {err}")
    else:
        print(f"Kafka message delivered to {msg.topic()} [{msg.partition()}]")

async def publish_path_generated(user_id: str, path_id: str, title: str) -> None:
    """
    Publishes an event declaring a new learning path exists for down-stream consumers 
    (like Notifications or Content Delivery).
    """
    if not _producer:
        return

    event = {
        "event_type": "path.generated",
        "user_id": str(user_id),
        "path_id": str(path_id),
        "title": title
    }

    try:
        _producer.produce(
            topic=TOPIC_PATH_GENERATED,
            key=str(user_id).encode("utf-8"),
            value=json.dumps(event).encode("utf-8"),
            callback=_delivery_report
        )
        _producer.poll(0)
    except Exception as e:
        print(f"Error producing path generation event to Kafka: {e}")
