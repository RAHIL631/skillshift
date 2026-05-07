import logging
import os
from datetime import datetime
from shared.utils.kafka_producer import KafkaEventProducer
from shared.kafka-schemas.events import CertificateIssuedEvent, CertificateIssuedPayload

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
producer = KafkaEventProducer(KAFKA_BOOTSTRAP_SERVERS, "cert-engine")

async def publish_certificate_issued(
    user_id: Any,
    cert_id: Any,
    cert_number: str,
    template_name: str,
    skills: list
):
    payload = CertificateIssuedPayload(
        user_id=user_id,
        certificate_id=cert_id,
        certificate_number=cert_number,
        template_name=template_name,
        issued_at=datetime.utcnow(),
        skills_covered=skills
    )
    
    event = CertificateIssuedEvent(payload=payload)
    await producer.publish(event)
