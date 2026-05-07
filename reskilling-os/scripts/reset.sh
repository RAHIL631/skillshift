#!/bin/bash

# Workforce Reskilling Platform - Reset Script

echo "--- Resetting Workforce Reskilling Platform ---"

# 1. Tear down everything
echo "Stopping all containers and removing volumes..."
docker compose down -v

# 2. Clear local data (if any)
# rm -rf ./data/*

# 3. Start Fresh
echo "Running fresh setup..."
bash scripts/setup.sh

echo "--- Reset Complete! ---"
