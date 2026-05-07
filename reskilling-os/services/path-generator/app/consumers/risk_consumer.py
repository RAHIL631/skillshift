import os
import json
import asyncio
from confluent_kafka import Consumer, KafkaError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import AsyncSessionLocal
from app.models import PathPreferences

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_RISK_CALCULATED = os.getenv("KAFKA_TOPIC_RISK_CALCULATED", "risk.score.calculated")
GROUP_ID = "path-generator-group"

async def process_high_risk_event(msg_value: dict):
    """
    React to incoming risk scores. If a user has a high risk, we might
    pre-warm a path template or send a notification to prompt them.
    We don't Auto-Generate LLM paths by default because it runs up the API bill.
    """
    score = float(msg_value.get("personal_risk_score", 0.0))
    user_id = msg_value.get("user_id")
    role_name = msg_value.get("role_name", "Unknown")
    
    if score >= 60.0:
        # User is at high risk. Log for analytics or prompt.
        print(f"🔔 HIGH RISK ALERT ({score}) for User {user_id} in role {role_name}")
        
        # In a real setup, we might hit the path generation cache to see if we have generic
        # paths ready for their likely transition tracks, saving API costs.

async def consume_risk_events():
    """Background task bounding the Kafka Consumer loop."""
    conf = {
        'bootstrap.servers': KAFKA_BOOTSTRAP_SERVERS,
        'group.id': GROUP_ID,
        'auto.offset.reset': 'latest'
    }

    try:
        consumer = Consumer(conf)
        consumer.subscribe([TOPIC_RISK_CALCULATED])
        print(f"Subscribed to Kafka topic: {TOPIC_RISK_CALCULATED} for proactive pathing.")
        
        while True:
            # yield to event loop if no messages
            msg = consumer.poll(1.0)
            
            if msg is None:
                await asyncio.sleep(0.5) # slow yield
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                else:
                    print(f"Kafka risk consumer error: {msg.error()}")
                    continue
            
            try:
                data = json.loads(msg.value().decode('utf-8'))
                await process_high_risk_event(data)
            except Exception as e:
                print(f"Failed to process risk message payload: {e}")
                
    except Exception as e:
         print(f"Consumer startup failed: {e}")
    finally:
         if 'consumer' in locals():
             consumer.close()
