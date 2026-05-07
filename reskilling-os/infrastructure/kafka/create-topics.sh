#!/bin/bash

# Script to create Kafka topics for the Workforce Reskilling Platform

KAFKA_BROKER="localhost:9092"
KAFKA_CONTAINER="reskilling-kafka"

# Function to create a topic
create_topic() {
    local topic_name=$1
    local partitions=$2
    local replication_factor=$3
    local retention_ms=$4

    echo "Creating topic: $topic_name (Partitions: $partitions, Replication: $replication_factor, Retention: $retention_ms ms)"
    
    docker exec $KAFKA_CONTAINER kafka-topics.sh \
        --create \
        --if-not-exists \
        --bootstrap-server $KAFKA_BROKER \
        --topic "$topic_name" \
        --partitions "$partitions" \
        --replication-factor "$replication_factor" \
        --config retention.ms="$retention_ms"
}

# Create topics based on the configuration in shared/kafka-schemas/topics.py
create_topic "skill.assessment.completed" 6 1 604800000
create_topic "risk.score.calculated" 3 1 604800000
create_topic "path.generated" 3 1 604800000
create_topic "path.step.completed" 6 1 604800000
create_topic "certificate.issued" 3 1 604800000
create_topic "job.match.found" 6 1 604800000
create_topic "application.status.changed" 3 1 604800000

# Create DLQs
create_topic "skill.assessment.completed.dlq" 1 1 604800000
create_topic "risk.score.calculated.dlq" 1 1 604800000
create_topic "path.generated.dlq" 1 1 604800000
create_topic "path.step.completed.dlq" 1 1 604800000
create_topic "certificate.issued.dlq" 1 1 604800000
create_topic "job.match.found.dlq" 1 1 604800000
create_topic "application.status.changed.dlq" 1 1 604800000

echo "All Kafka topics created successfully!"
