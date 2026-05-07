import json
from typing import Any, Callable, Optional
from kafka import KafkaProducer, KafkaConsumer
from kafka.errors import KafkaError
from shared.utils.logger import get_logger

logger = get_logger("kafka_client")


class KafkaEventProducer:
    """Shared Kafka producer for publishing events."""

    def __init__(self, bootstrap_servers: str):
        self.producer = KafkaProducer(
            bootstrap_servers=bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
            key_serializer=lambda k: k.encode("utf-8") if k else None,
            retries=3,
            acks="all",
        )
        logger.info(f"Kafka producer connected to {bootstrap_servers}")

    def publish(self, topic: str, value: Any, key: Optional[str] = None) -> None:
        try:
            future = self.producer.send(topic, value=value, key=key)
            future.get(timeout=10)
            logger.info(f"Published event to topic '{topic}'")
        except KafkaError as e:
            logger.error(f"Failed to publish to topic '{topic}': {e}")
            raise

    def close(self):
        self.producer.flush()
        self.producer.close()


class KafkaEventConsumer:
    """Shared Kafka consumer for subscribing to events."""

    def __init__(self, bootstrap_servers: str, group_id: str, topics: list[str]):
        self.consumer = KafkaConsumer(
            *topics,
            bootstrap_servers=bootstrap_servers,
            group_id=group_id,
            value_deserializer=lambda v: json.loads(v.decode("utf-8")),
            auto_offset_reset="earliest",
            enable_auto_commit=True,
        )
        logger.info(f"Kafka consumer subscribed to {topics} with group '{group_id}'")

    def consume(self, handler: Callable[[Any], None]) -> None:
        for message in self.consumer:
            try:
                logger.info(f"Received message from topic '{message.topic}'")
                handler(message.value)
            except Exception as e:
                logger.error(f"Error processing message: {e}")

    def close(self):
        self.consumer.close()
