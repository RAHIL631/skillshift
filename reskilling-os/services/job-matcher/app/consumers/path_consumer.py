import os
import json
import asyncio
from confluent_kafka import Consumer, KafkaError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import AsyncSessionLocal
from app.services.matcher import SkillsBasedMatcher
from app.services.kafka_producer import publish_job_match_found

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_PATH_COMPLETED = os.getenv("KAFKA_TOPIC_PATH_COMPLETED", "path.completed")
GROUP_ID = "job-matcher-group"

async def process_path_completion_event(msg_value: dict):
    """
    When a user completes a learning path, their trajectory changes.
    We recalculate their job matches dynamically and notify if a threshold is crossed.
    """
    user_id = msg_value.get("user_id")
    if not user_id:
        return
        
    async with AsyncSessionLocal() as db:
        print(f"Recalculating matches for user {user_id} after path completion...")
        new_matches = await SkillsBasedMatcher.find_matches_for_worker(worker_id=user_id, db=db, min_score=75)
        
        # Determine top new matches that cross the high-confidence reporting threshold
        for match in new_matches:
             if not match.is_worker_notified and match.match_score >= 80.0:
                  # Set true to avoid spamming
                  match.is_worker_notified = True
                  await publish_job_match_found(
                      worker_id=str(match.worker_id),
                      job_id=str(match.job_posting_id),
                      match_score=match.match_score
                  )
        await db.commit()

async def consume_path_events():
    """Background task bounding the Kafka Consumer loop."""
    conf = {
        'bootstrap.servers': KAFKA_BOOTSTRAP_SERVERS,
        'group.id': GROUP_ID,
        'auto.offset.reset': 'latest'
    }

    try:
        consumer = Consumer(conf)
        consumer.subscribe([TOPIC_PATH_COMPLETED])
        print(f"Subscribed to Kafka topic: {TOPIC_PATH_COMPLETED} for dynamic matching.")
        
        while True:
            # yield to event loop if no messages
            msg = consumer.poll(1.0)
            
            if msg is None:
                await asyncio.sleep(0.5) 
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                else:
                    print(f"Kafka consumer error: {msg.error()}")
                    continue
            
            try:
                data = json.loads(msg.value().decode('utf-8'))
                await process_path_completion_event(data)
            except Exception as e:
                print(f"Failed to process match triggering payload: {e}")
                
    except Exception as e:
         print(f"Consumer startup failed: {e}")
    finally:
         if 'consumer' in locals():
             consumer.close()
