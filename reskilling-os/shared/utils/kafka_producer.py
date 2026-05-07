import json
import asyncio
import logging
from typing import List, Optional
from aiokafka import AIOKafkaProducer
from shared.kafka-schemas.events import BaseEvent

logger = logging.getLogger(__name__)

class KafkaEventProducer:
    def __init__(self, bootstrap_servers: str, service_name: str):
        self.bootstrap_servers = bootstrap_servers
        self.service_name = service_name
        self.producer: Optional[AIOKafkaProducer] = None

    async def _ensure_producer(self):
        if self.producer is None:
            self.producer = AIOKafkaProducer(
                bootstrap_servers=self.bootstrap_servers,
                value_serializer=lambda v: json.dumps(v, default=str).encode('utf-8'),
                acks='all',
                retry_backoff_ms=500
            )
            await self.producer.start()
            logger.info(f"Kafka Producer for {self.service_name} started.")

    async def publish(self, event: BaseEvent) -> None:
        await self._ensure_producer()
        attempts = 0
        max_attempts = 3
        
        while attempts < max_attempts:
            try:
                # Ensure the source service is correctly set
                event.source_service = self.service_name
                
                await self.producer.send_and_wait(
                    topic=event.event_type,
                    value=event.dict()
                )
                logger.info(f"Event {event.event_id} published to {event.event_type}")
                return
            except Exception as e:
                attempts += 1
                logger.error(f"Attempt {attempts} failed to publish event {event.event_id}: {str(e)}")
                if attempts >= max_attempts:
                    logger.critical(f"Failed to publish event {event.event_id} after {max_attempts} attempts.")
                    raise e
                await asyncio.sleep(1)

    async def publish_batch(self, events: List[BaseEvent]) -> None:
        await self._ensure_producer()
        # For simplicity in this demo, we'll just publish sequentially, but could use a batching approach
        for event in events:
            await self.publish(event)

    async def stop(self):
        if self.producer:
            await self.producer.stop()
            logger.info(f"Kafka Producer for {self.service_name} stopped.")
