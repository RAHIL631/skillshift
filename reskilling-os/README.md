# Workforce Reskilling OS

A high-performance, event-driven microservices platform for worker displacement risk assessment, personalized reskilling, and automated job matching.

## 🏗️ Architecture

```ascii
                                  +-------------------+
                                  |  Kong API Gateway | (Port 8888)
                                  +---------+---------+
                                            |
      +-----------------+-------------------+-----------------+-----------------+
      |                 |                   |                 |                 |
+-----+-----+     +-----+-----+       +-----+-----+     +-----+-----+     +-----+-----+
|  Auth     |     |  Skills   |       | AI Risk   |     | Path Gen  |     | Job Match |
| (8000)    |     | (8001)    |       | (8002)    |     | (8003)    |     | (8006)    |
| Postgres  |     | Postgres  |       | Postgres  |     | Postgres  |     | Postgres  |
+-----+-----+     +-----+-----+       +-----+-----+     +-----+-----+     +-----+-----+
      |                 |                   |                 |                 |
      +-----------------+---------+---------+-----------------+-----------------+
                                  |
                        +---------v---------+
                        |   Apache Kafka    | (Event Bus)
                        +---------+---------+
                                  |
      +-----------------+---------+---------+-----------------+
      |                 |                   |                 |
+-----+-----+     +-----+-----+       +-----+-----+     +-----+-----+
| Cert Eng  |     | Notif     |       | Analytics |     | AI Engine |
| (8005)    |     | (8007)    |       | (8008)    |     | (External)|
| Postgres  |     | Postgres  |       | Timescale |     | (LLMs)    |
+-----------+     +-----------+       +-----------+     +-----------+

[ Observability: Prometheus (9090) | Grafana (3000) | Jaeger (16686) ]
```

## 📋 Prerequisites

- **Docker & Docker Compose**: Orchestration and infrastructure.
- **Node.js 20+**: Frontend development (Vite).
- **Python 3.11+**: Backend services (FastAPI).
- **kubectl & Helm**: Production deployment.
- **Stripe CLI**: Local billing testing.

## 🚀 Quick Start

Get the entire platform running locally with five commands:

```bash
# 1. Clone & Setup Environments
git clone https://github.com/reskilling-os/reskilling-os.git
cd reskilling-os && cp .env.example .env

# 2. Build and Start Infrastructure + Services
# (Unified Supabase DB used for data storage)
docker-compose up -d --build

# 3. Setup Databases (Migrate & Seed)
# Runs migrations against Supabase schemas
make setup-db

# 4. Install Frontend Dependencies
cd services/worker-portal && npm install && cd ../..

# 5. Access the Platform (http://localhost:3000)
```

## 📂 Service Directory

| Service | Port | Responsibility | Database |
| :--- | :--- | :--- | :--- |
| **Auth** | 8000 | User Identity, JWT, Stripe Billing | reskilling_auth (PG) |
| **Skills** | 8001 | Assessments, Skill Gap Analysis | reskilling_skills (PG) |
| **AI Risk**| 8002 | Worker displacement risk scoring | reskilling_risk (PG) |
| **Path Gen**| 8003 | Personalized learning path generation | reskilling_paths (PG) |
| **Certs** | 8005 | PDF Certificate generation & storage | reskilling_certs (PG) |
| **Jobs** | 8006 | Employer job matching & applications | reskilling_jobs (PG) |
| **Notif** | 8007 | Email, In-app & Push notifications | reskilling_notifications (PG) |
| **Analytics**| 8008 | Platform-wide event tracking & metrics | reskilling_analytics (Timescale) |

## 🔑 Environment Variables Reference

| Variable | Description | Default |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Your Supabase project URL | `https://gefqdkwdogjzuijkxxzf.supabase.co` |
| `SUPABASE_ANON_KEY`| Client-side anonymous key | `eyJhbG...` |
| `DATABASE_URL` | Supabase Transaction Bouncer URL | `postgres://postgres.[id]:[pwd]@...:6543/postgres` |
| `REDIS_URL` | Cache and Rate Limiting connection | `redis://localhost:6379` |
| `KAFKA_BOOTSTRAP_SERVERS`| Kafka cluster address | `localhost:9092` |
| `JWT_SECRET` | Secret for signing auth tokens | `super-secret-key` |
| `STRIPE_SECRET_KEY` | Stripe billing API key | `sk_test_...` |
| `OPENAI_API_KEY` | Key for AI path generation | `sk-proj-...` |

## 📖 API Documentation

Each service provides interactive Swagger UI documentation:
- Auth: `http://localhost:8000/docs`
- Skills: `http://localhost:8001/docs`
- Path Generator: `http://localhost:8003/docs`
- Full Gateway: `http://localhost:8888/auth/docs` (etc.)

## 🧪 Testing

Run comprehensive tests across all microservices:

```bash
# Run all backend tests
make test

# Check coverage
make coverage

# Frontend tests
cd services/worker-portal && npm test
```

## 🚢 Deployment Guide (EKS)

1. **Infrastructure**: Provision EKS cluster using `infrastructure/terraform/`.
2. **Secrets**: Apply Kubernetes secrets: `kubectl apply -f infrastructure/k8s/secrets.yaml`.
3. **Database**: Provision RDS instances or use `infrastructure/k8s/databases/` StatefulSets.
4. **Helm Deployment**:
   ```bash
   helm upgrade --install reskilling-os ./infrastructure/helm/reskilling-os
   ```
5. **Gateway**: Configure Kong Ingress with `infrastructure/k8s/gateway/kong-ingress.yaml`.

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`).
2. Implement with unit tests and docstrings.
3. Ensure `make lint` passes.
4. Submit a Pull Request for review.

---
© 2026 Workforce Reskilling OS Team.
