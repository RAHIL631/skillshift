import os
import json
from confluent_kafka import Producer

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_CERTIFICATE_ISSUED = os.getenv("KAFKA_TOPIC_CERTIFICATE_ISSUED", "certificate.issued")

try:
    _producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
except Exception as e:
    print(f"Warning: Kafka producer init failed: {e}")
    _producer = None


def _delivery_report(err, msg):
    if err:
        print(f"Kafka delivery failed: {err}")


async def publish_certificate_issued(
    user_id: str,
    cert_id: str,
    cert_number: str,
    skill_domains: list,
) -> None:
    if not _producer:
        return
    event = {
        "event_type": "certificate.issued",
        "user_id": user_id,
        "certificate_id": cert_id,
        "certificate_number": cert_number,
        "skill_domains": skill_domains,
    }
    try:
        _producer.produce(
            topic=TOPIC_CERTIFICATE_ISSUED,
            key=user_id.encode("utf-8"),
            value=json.dumps(event).encode("utf-8"),
            callback=_delivery_report,
        )
        _producer.poll(0)
    except Exception as e:
        print(f"Error producing certificate.issued: {e}")
