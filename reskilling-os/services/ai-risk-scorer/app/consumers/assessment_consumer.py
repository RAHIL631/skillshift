import os
import json
import asyncio
from datetime import datetime
from uuid import UUID
from confluent_kafka import Consumer, KafkaError, KafkaException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import AsyncSessionLocal
from app.models import RoleRiskProfile, UserRiskSnapshot
from app.services.risk_calculator import AIRiskCalculator
from app.services.kafka_producer import publish_risk_score_calculated

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_ASSESSMENT_COMPLETED = os.getenv("KAFKA_TOPIC_ASSESSMENT_COMPLETED", "skill.assessment.completed")
GROUP_ID = "ai-risk-scorer-group"

async def process_assessment_event(msg_value: dict):
    """Business logic to process the ingested skill assessment."""
    user_id = msg_value.get("user_id")
    skill_profile = msg_value.get("skill_profile", {})
    
    # We need to know the user's current "role" to evaluate their risk.
    # The assessment event might contain it, or we infer it. 
    # For now, we will pick their highest 'role_readiness' mapping, 
    # or fallback to a default generic "Software Developer" for evaluation prototyping.
    role_readiness = skill_profile.get("role_readiness", {})
    
    if role_readiness:
        # Get the role they are most ready for
        current_role = max(role_readiness.items(), key=lambda x: x[1])[0]
    else:
        current_role = "Software Developer" # Fallback if missing

    async with AsyncSessionLocal() as db:
        from sqlalchemy import select
        # 1. Fetch the generic RoleRiskProfile for this role
        stmt = select(RoleRiskProfile).where(RoleRiskProfile.role_name.ilike(current_role))
        res = await db.execute(stmt)
        role_profile = res.scalars().first()
        
        if not role_profile:
            print(f"No risk profile defined in DB for role: {current_role}. Cannot calculate personal score.")
            return

        # 2. Calculate personal risk
        personal_score = AIRiskCalculator.calculate_personal_risk(
            role_risk=role_profile,
            skill_profile=skill_profile
        )
        
        # 3. Estimate timeline
        months_est = AIRiskCalculator.estimate_timeline(
            risk_score=personal_score, 
            industry_trend=role_profile.job_posting_trend
        )
        
        # 4. Save UserRiskSnapshot
        snapshot = UserRiskSnapshot(
            user_id=UUID(user_id),
            role_name=current_role,
            risk_score_at_time=role_profile.displacement_risk_score,
            skill_profile_snapshot=skill_profile,
            personal_risk_score=personal_score,
            months_to_significant_impact=months_est,
            created_at=datetime.utcnow()
        )
        db.add(snapshot)
        await db.commit()
        
        # 5. Publish outbound event
        await publish_risk_score_calculated(
            user_id=user_id,
            role_name=current_role,
            score=personal_score,
            months_est=months_est
        )
        print(f"Processed personal risk for {user_id} - Role: {current_role} - Score: {personal_score}")


async def consume_assessments():
    """Background task bounding the Kafka Consumer loop."""
    conf = {
        'bootstrap.servers': KAFKA_BOOTSTRAP_SERVERS,
        'group.id': GROUP_ID,
        'auto.offset.reset': 'latest'
    }

    try:
        consumer = Consumer(conf)
        consumer.subscribe([TOPIC_ASSESSMENT_COMPLETED])
        print(f"Subscribed to Kafka topic: {TOPIC_ASSESSMENT_COMPLETED}")
        
        while True:
            # yield to event loop if no messages
            msg = consumer.poll(1.0)
            
            if msg is None:
                await asyncio.sleep(0.1) # yield control
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                else:
                    print(f"Kafka consumer error: {msg.error()}")
                    continue
            
            print(f"Received message: {msg.value().decode('utf-8')}")
            try:
                data = json.loads(msg.value().decode('utf-8'))
                await process_assessment_event(data)
            except Exception as e:
                print(f"Failed to process message payload: {e}")
                
    except Exception as e:
         print(f"Consumer startup failed: {e}")
    finally:
         if 'consumer' in locals():
             consumer.close()
