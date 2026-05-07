import json
import logging
from typing import List, Callable, Awaitable, Optional
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer
from pydantic import ValidationError

logger = logging.getLogger(__name__)

class KafkaEventConsumer:
    def __init__(self, topics: List[str], group_id: str, bootstrap_servers: str):
        self.topics = topics
        self.group_id = group_id
        self.bootstrap_servers = bootstrap_servers
        self.consumer: Optional[AIOKafkaConsumer] = None
        self.dlq_producer: Optional[AIOKafkaProducer] = None

    async def _init_dlq_producer(self):
        if self.dlq_producer is None:
            self.dlq_producer = AIOKafkaProducer(
                bootstrap_servers=self.bootstrap_servers,
                value_serializer=lambda v: json.dumps(v).encode('utf-8')
            )
            await self.dlq_producer.start()

    async def start(self, handler: Callable[[dict], Awaitable[None]]) -> None:
        self.consumer = AIOKafkaConsumer(
            *self.topics,
            bootstrap_servers=self.bootstrap_servers,
            group_id=self.group_id,
            enable_auto_commit=False,
            auto_offset_reset='earliest',
            value_deserializer=lambda v: json.loads(v.decode('utf-8'))
        )
        
        await self.consumer.start()
        logger.info(f"Kafka Consumer for {self.topics} started (Group: {self.group_id}).")
        
        try:
            async for msg in self.consumer:
                try:
                    logger.info(f"Received message from {msg.topic}")
                    await handler(msg.value)
                    await self.consumer.commit()
                except Exception as e:
                    logger.error(f"Error processing message from {msg.topic}: {str(e)}")
                    await self._handle_failure(msg)
        finally:
            await self.consumer.stop()

    async def _handle_failure(self, msg):
        """Handle repeated failures by moving the message to a Dead Letter Queue (DLQ)."""
        dlq_topic = f"{msg.topic}.dlq"
        logger.warning(f"Moving failed message from {msg.topic} to {dlq_topic}")
        
        await self._init_dlq_producer()
        try:
            await self.dlq_producer.send_and_wait(
                topic=dlq_topic,
                value={
                    "original_topic": msg.topic,
                    "payload": msg.value,
                    "error": "Repeated failure in consumer"
                }
            )
            # Commit the offset in the original topic so we don't get stuck in a loop
            await self.consumer.commit()
        except Exception as e:
            logger.error(f"Failed to publish to DLQ {dlq_topic}: {str(e)}")

    async def stop(self):
        if self.consumer:
            await self.consumer.stop()
        if self.dlq_producer:
            await self.dlq_producer.stop()
        logger.info("Kafka Consumer stopped.")
