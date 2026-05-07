#!/bin/bash

# Master setup script for Workforce Reskilling Platform Databases

echo "Starting database infrastructure..."
docker compose -f infrastructure/docker-compose.db.yml up -d

echo "Waiting for databases to be healthy..."
# Simple wait for postgres
sleep 10

SERVICES=(
    "auth-service"
    "skills-assessment"
    "ai-risk-scorer"
    "path-generator"
    "job-matcher"
    "cert-engine"
    "notifications"
    "analytics"
)

for SERVICE in "${SERVICES[@]}"; do
    echo "------------------------------------------------"
    echo "Configuring $SERVICE..."
    echo "------------------------------------------------"
    
    cd "services/$SERVICE" || continue
    
    # Run migrations
    echo "Running migrations for $SERVICE..."
    alembic upgrade head
    
    # Run seed data
    echo "Seeding data for $SERVICE..."
    python scripts/seed_data.py
    
    cd ../..
done

echo "Database setup complete!"
