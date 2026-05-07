import os
import json
from datetime import datetime
from confluent_kafka import Producer

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_RISK_CALCULATED = os.getenv("KAFKA_TOPIC_RISK_CALCULATED", "risk.score.calculated")

try:
    _producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
except Exception as e:
    print(f"Warning: Failed to init Kafka Producer: {e}")
    _producer = None

def _delivery_report(err, msg):
    if err is not None:
        print(f"Kafka message delivery failed: {err}")
    else:
        print(f"Kafka message delivered to {msg.topic()} [{msg.partition()}]")

async def publish_risk_score_calculated(user_id: str, role_name: str, score: float, months_est: int) -> None:
    """
    Publish the computed personal AI displacement risk out to the broader bus.
    """
    if not _producer:
        return
        
    event = {
        "event_type": "risk.score.calculated",
        "user_id": str(user_id),
        "role_name": role_name,
        "personal_risk_score": score,
        "months_to_significant_impact": months_est,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    try:
        _producer.produce(
            topic=TOPIC_RISK_CALCULATED,
            key=str(user_id).encode("utf-8"),
            value=json.dumps(event).encode("utf-8"),
            callback=_delivery_report
        )
        _producer.poll(0)
    except Exception as e:
        print(f"Error producing to Kafka risk topic: {e}")
