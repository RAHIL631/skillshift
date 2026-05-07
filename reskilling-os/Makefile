.PHONY: up down restart logs ps shell migrate seed test setup reset check-health

# Default target
all: up

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

ps:
	docker compose ps

# Access a service shell
shell:
	docker exec -it reskilling-$(service) /bin/bash

# Database management
migrate:
	@for service in auth-service skills-assessment ai-risk-scorer path-generator cert-engine job-matcher notifications analytics; do \
		echo "Migrating $$service..."; \
		docker compose run --rm $$service alembic upgrade head; \
	done

seed:
	@for service in auth-service skills-assessment ai-risk-scorer path-generator cert-engine job-matcher notifications analytics; do \
		echo "Seeding $$service..."; \
		docker compose run --rm $$service python scripts/seed_data.py; \
	done

# Run tests (example for auth-service)
test:
	docker compose run --rm auth-service pytest

# Automation
setup:
	bash scripts/setup.sh

reset:
	bash scripts/reset.sh

# Monitoring
check-health:
	@docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
