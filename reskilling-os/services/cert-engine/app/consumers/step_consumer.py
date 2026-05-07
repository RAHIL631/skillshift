import os
import json
import asyncio
from confluent_kafka import Consumer, KafkaError

from app.db.database import AsyncSessionLocal
from app.services.cert_issuer import issue_certificate
from app.services.kafka_producer import publish_certificate_issued
from app.models import CertificateTemplate
from sqlalchemy import select

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_PATH_STEP_COMPLETED = os.getenv("KAFKA_TOPIC_PATH_STEP_COMPLETED", "path.step.completed")
GROUP_ID = "cert-engine-group"


async def process_step_completed(msg_value: dict):
    """
    Auto-issue a certificate if:
      1. The step's completion_evidence == "certificate"
      2. The user's assessment_score >= template required_score
    """
    completion_evidence = msg_value.get("completion_evidence", "")
    if completion_evidence != "certificate":
        return  # nothing to do

    user_id = msg_value.get("user_id")
    user_name = msg_value.get("user_name", "Unknown Learner")
    user_email = msg_value.get("user_email", "")
    assessment_score = float(msg_value.get("assessment_score", 0.0))
    skill_domains = msg_value.get("skill_domains", [])
    learning_path_id = msg_value.get("learning_path_id")

    if not user_id or assessment_score <= 0:
        return

    async with AsyncSessionLocal() as db:
        # Find a matching template by skill domain overlap
        stmt = select(CertificateTemplate)
        templates = (await db.execute(stmt)).scalars().all()

        matched_template = None
        for tmpl in templates:
            tmpl_skills = set(s.lower() for s in tmpl.skill_domains_covered)
            event_skills = set(s.lower() for s in skill_domains)
            if tmpl_skills & event_skills and assessment_score >= tmpl.required_score:
                matched_template = tmpl
                break

        if not matched_template:
            print(f"No matching template found for skills {skill_domains} at score {assessment_score}")
            return

        try:
            cert = await issue_certificate(
                db=db,
                user_id=user_id,
                user_name=user_name,
                user_email=user_email,
                template_id=str(matched_template.id),
                assessment_score=assessment_score,
                learning_path_id=learning_path_id,
            )
            await publish_certificate_issued(
                user_id=str(cert.user_id),
                cert_id=str(cert.id),
                cert_number=cert.certificate_number,
                skill_domains=cert.skill_domains,
            )
            print(f"✅ Auto-issued certificate {cert.certificate_number} to {user_name}")
        except Exception as e:
            print(f"Auto-issuance failed: {e}")


async def consume_step_events():
    """Background Kafka consumer for path.step.completed."""
    conf = {
        "bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS,
        "group.id": GROUP_ID,
        "auto.offset.reset": "latest",
    }
    try:
        consumer = Consumer(conf)
        consumer.subscribe([TOPIC_PATH_STEP_COMPLETED])
        print(f"Subscribed to Kafka topic: {TOPIC_PATH_STEP_COMPLETED}")

        while True:
            msg = consumer.poll(1.0)
            if msg is None:
                await asyncio.sleep(0.5)
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                print(f"Kafka consumer error: {msg.error()}")
                continue
            try:
                data = json.loads(msg.value().decode("utf-8"))
                await process_step_completed(data)
            except Exception as e:
                print(f"Failed to process step event: {e}")
    except Exception as e:
        print(f"Consumer startup failed: {e}")
    finally:
        if "consumer" in locals():
            consumer.close()
