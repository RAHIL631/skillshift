#!/bin/bash

# Workforce Reskilling Platform - Master Setup Script

echo "--- Starting Workforce Reskilling Platform Setup ---"

# 1. Copy env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Action Required: Please update your .env file with actual credentials before continuing."
    exit 1
fi

# 2. Start Infrastructure
echo "Starting infrastructure services..."
docker compose up -d postgres-auth postgres-skills postgres-risk postgres-paths postgres-jobs postgres-certs postgres-notifications postgres-analytics redis kafka zookeeper elasticsearch

# 3. Wait for databases to be healthy
echo "Waiting for databases to be ready..."
MAX_RETRIES=30
RETRIES=0
until docker exec reskilling-db-auth pg_isready -U postgres > /dev/null 2>&1; do
  echo "Still waiting for postgres-auth..."
  sleep 2
  RETRIES=$((RETRIES+1))
  if [ $RETRIES -ge $MAX_RETRIES ]; then
    echo "❌ Timeout waiting for postgres-auth to start. Please check docker logs using: docker compose logs postgres-auth"
    exit 1
  fi
done

# 4. Run Migrations & Seeding for all services
echo "Running migrations and seeding..."
SERVICES=("auth-service" "skills-assessment" "ai-risk-scorer" "path-generator" "cert-engine" "job-matcher" "notifications" "analytics")

for SERVICE in "${SERVICES[@]}"; do
    echo "Setting up $SERVICE..."
    docker compose run --rm $SERVICE alembic upgrade head
    docker compose run --rm $SERVICE python scripts/seed_data.py
done

# 5. Create Kafka Topics
echo "Creating Kafka topics..."
bash infrastructure/kafka/create-topics.sh

# 6. Start Application Services
echo "Starting application services and frontends..."
docker compose up -d

# 7. Final Health Check
echo "Performing final health check..."
sleep 10
for SERVICE in "${SERVICES[@]}"; do
    STATUS=$(docker inspect --format='{{.State.Health.Status}}' reskilling-$SERVICE)
    echo "$SERVICE status: $STATUS"
done

echo "--- Setup Complete! Platform is running at http://localhost:8888 ---"
