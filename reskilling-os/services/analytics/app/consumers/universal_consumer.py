import os
import json
import uuid
import asyncio
from datetime import datetime
from confluent_kafka import Consumer, KafkaError, TopicPartition

from app.db.clickhouse import get_ch_client
from app.db.redis import get_redis

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
GROUP_ID = os.getenv("KAFKA_GROUP_ID", "analytics-universal-group")

# We want to listen to EVERYTHING to build a pristine data warehouse
TARGET_TOPICS = [
    "skill.assessment.completed",
    "risk.score.calculated",
    "path.generated",
    "path.step.completed",
    "certificate.issued",
    "job.match.found",
    "application.status.changed"
]

async def _increment_realtime_counters(topic: str, payload: dict):
    """Update Redis for the live dashboard."""
    redis = await get_redis()
    today = datetime.utcnow().strftime("%Y-%m-%d")
    
    # Active Users
    user_id = payload.get("user_id") or payload.get("worker_id")
    if user_id:
        await redis.sadd(f"active_users:{today}", user_id)
        # expire the set after 2 days to prevent indefinite memory leak
        await redis.expire(f"active_users:{today}", 172800)

    # Specific topic counters
    if topic == "path.generated":
        await redis.incr(f"paths_started:{today}")
    elif topic == "certificate.issued":
        await redis.incr(f"certs_issued:{today}")


async def process_universal_event(topic: str, payload: dict):
    """
    1. Dump standard log into `events`.
    2. Route specific data to specialized MergeTrees.
    """
    ch_client = await get_ch_client()
    timestamp = datetime.utcnow()
    event_id = str(uuid.uuid4())
    user_id = payload.get("user_id") or payload.get("worker_id") or str(uuid.UUID(int=0))
    session_id = payload.get("session_id") or str(uuid.uuid4()) # Mock session if absent
    
    # 1. Universal Events Table Write
    try:
        await ch_client.execute(
            """
            INSERT INTO events (event_id, user_id, event_type, properties, session_id, timestamp)
            VALUES
            """,
            (
                uuid.UUID(event_id),
                uuid.UUID(user_id),
                topic,
                json.dumps(payload),
                uuid.UUID(session_id),
                timestamp
            )
        )
    except Exception as e:
        print(f"[Analytics] Failed base events insert: {e}")

    # 2. Specialized Table Routing
    if topic == "skill.assessment.completed":
        # Extract skills and scores and store them relationally 
        # (assuming payload has structure: {score: 85, skill_domains: ["Python", "SQL"]})
        try:
            score = float(payload.get("score", 0.0))
            skills = payload.get("skill_domains", [])
            for skill in skills:
                # Issue mocked UUID for skill for this demo analytics environment
                mock_skill_id = uuid.uuid5(uuid.NAMESPACE_OID, skill)
                await ch_client.execute(
                   """
                   INSERT INTO skill_scores_history (user_id, skill_domain_id, skill_domain_name, score, recorded_at)
                   VALUES
                   """,
                   (uuid.UUID(user_id), mock_skill_id, skill, score, timestamp)
                )
        except Exception as e:
            print(f"[Analytics] Failed skill_scores_history insert: {e}")
            
    elif topic == "job.match.found":
        # Track macro job market signals from matches
        try:
            role = payload.get("job_title", "Unknown Role")
            match_score = float(payload.get("match_score", 0.0))
            
            await ch_client.execute(
                """
                INSERT INTO job_market_signals (role_name, metric, value, recorded_at)
                VALUES
                """,
                (role, "platform_match_generated", match_score, timestamp)
            )
        except Exception as e:
            print(f"[Analytics] Failed job_market_signals insert: {e}")

    # 3. Synchronous Redis Cache Updates
    await _increment_realtime_counters(topic, payload)


async def consume_all_events():
    """Background Kafka consumer tracking all platform activity."""
    conf = {
        "bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS,
        "group.id": GROUP_ID,
        "auto.offset.reset": "latest",
    }
    try:
        consumer = Consumer(conf)
        consumer.subscribe(TARGET_TOPICS)
        print(f"[Analytics] Universal Consumer Subscribed to: {TARGET_TOPICS}")

        while True:
            msg = consumer.poll(1.0)
            if msg is None:
                await asyncio.sleep(0.5)
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                print(f"[Kafka] Consumer error: {msg.error()}")
                continue
            try:
                payload = json.loads(msg.value().decode("utf-8"))
                await process_universal_event(msg.topic(), payload)
            except Exception as e:
                print(f"[UniversalConsumer] Failed processing event: {e}")
    except Exception as e:
        print(f"[UniversalConsumer] Startup failed: {e}")
    finally:
        if "consumer" in locals():
            consumer.close()
