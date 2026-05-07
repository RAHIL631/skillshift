#!/usr/bin/env python3
"""
seed-db.py - Seed the reskilling-os services with realistic sample data.
Run after docker-compose up to pre-populate all services.
"""
import asyncio
import httpx
import json
from datetime import datetime

BASE_URLS = {
    "skills":   "http://localhost:8001",
    "risk":     "http://localhost:8002",
    "path":     "http://localhost:8003",
    "content":  "http://localhost:8004",
    "certs":    "http://localhost:8005",
    "matcher":  "http://localhost:8006",
    "notif":    "http://localhost:8007",
    "analytics":"http://localhost:8008",
}

SAMPLE_SKILLS = [
    {"name": "Python",           "category": "Programming",    "description": "Python programming language",     "market_demand_score": 0.95},
    {"name": "SQL",              "category": "Data",           "description": "Structured Query Language",       "market_demand_score": 0.90},
    {"name": "Machine Learning", "category": "AI/ML",          "description": "ML algorithms and modeling",      "market_demand_score": 0.92},
    {"name": "Docker",           "category": "DevOps",         "description": "Container platform",              "market_demand_score": 0.88},
    {"name": "Kubernetes",       "category": "DevOps",         "description": "Container orchestration",         "market_demand_score": 0.85},
    {"name": "Apache Kafka",     "category": "Data",           "description": "Distributed event streaming",     "market_demand_score": 0.82},
    {"name": "React",            "category": "Frontend",       "description": "JavaScript UI library",           "market_demand_score": 0.87},
    {"name": "FastAPI",          "category": "Backend",        "description": "Python async web framework",      "market_demand_score": 0.80},
    {"name": "TensorFlow",       "category": "AI/ML",          "description": "Deep learning framework",         "market_demand_score": 0.83},
    {"name": "TypeScript",       "category": "Programming",    "description": "Typed JavaScript superset",       "market_demand_score": 0.86},
    {"name": "Terraform",        "category": "DevOps",         "description": "Infrastructure as Code",          "market_demand_score": 0.79},
    {"name": "dbt",              "category": "Data",           "description": "Data build tool for analytics",   "market_demand_score": 0.78},
]

SAMPLE_WORKERS = [
    {"external_id": "w001", "name": "Alice Johnson",   "email": "alice@example.com",   "current_role": "Data Entry Clerk",  "industry": "Finance"},
    {"external_id": "w002", "name": "Bob Martinez",    "email": "bob@example.com",     "current_role": "Warehouse Operator","industry": "Logistics"},
    {"external_id": "w003", "name": "Carol Williams",  "email": "carol@example.com",   "current_role": "Customer Support",  "industry": "Retail"},
    {"external_id": "w004", "name": "David Chen",      "email": "david@example.com",   "current_role": "Quality Inspector", "industry": "Manufacturing"},
    {"external_id": "w005", "name": "Eva Patel",       "email": "eva@example.com",     "current_role": "Admin Assistant",   "industry": "Healthcare"},
]

ANALYTICS_EVENTS = [
    {"event_type": "assessment_completed", "worker_id": "w001", "service_source": "skills-assessment", "payload": {"score": 85, "skill": "Python"}},
    {"event_type": "path_started",         "worker_id": "w002", "service_source": "path-generator",    "payload": {"target_role": "Data Engineer"}},
    {"event_type": "cert_issued",          "worker_id": "w001", "service_source": "cert-engine",       "payload": {"skill": "Python", "score": 88}},
    {"event_type": "job_match",            "worker_id": "w003", "service_source": "job-matcher",       "payload": {"job_title": "Frontend Developer", "match": 0.82}},
]


async def seed_skills(client: httpx.AsyncClient) -> list[str]:
    """Seed skills into the skills-assessment service."""
    print("\n📚 Seeding skills...")
    skill_ids = []
    for skill in SAMPLE_SKILLS:
        try:
            r = await client.post(f"{BASE_URLS['skills']}/api/v1/skills/", json=skill, timeout=10)
            if r.status_code in (200, 201):
                skill_ids.append(r.json()["id"])
                print(f"   ✓ Created skill: {skill['name']}")
            elif r.status_code == 422:
                print(f"   ⚠ Skill '{skill['name']}' already exists, skipping")
        except Exception as e:
            print(f"   ✗ Failed to create skill '{skill['name']}': {e}")
    return skill_ids


async def seed_workers(client: httpx.AsyncClient) -> list[str]:
    """Seed worker profiles into the skills-assessment service."""
    print("\n👷 Seeding workers...")
    worker_ids = []
    for worker in SAMPLE_WORKERS:
        try:
            r = await client.post(f"{BASE_URLS['skills']}/api/v1/assessments/../workers/", json=worker, timeout=10)
            if r.status_code in (200, 201):
                worker_ids.append(r.json()["id"])
                print(f"   ✓ Created worker: {worker['name']}")
        except Exception as e:
            print(f"   ⚠ Note for {worker['name']}: {e}")
    return worker_ids


async def seed_certs(client: httpx.AsyncClient) -> None:
    """Issue sample certificates via cert-engine."""
    print("\n🏅 Seeding certificates...")
    cert_payloads = [
        {"worker_id": "w001", "skill_name": "Python",           "score": 88.5},
        {"worker_id": "w001", "skill_name": "SQL",              "score": 91.0},
        {"worker_id": "w002", "skill_name": "Docker",           "score": 76.0},
        {"worker_id": "w003", "skill_name": "React",            "score": 82.5},
    ]
    for payload in cert_payloads:
        try:
            r = await client.post(f"{BASE_URLS['certs']}/api/v1/certs/issue", json=payload, timeout=10)
            if r.status_code in (200, 201):
                cert = r.json()
                print(f"   ✓ Issued cert: {payload['skill_name']} for worker {payload['worker_id']} (cert_id: {cert.get('cert_id', 'N/A')[:8]}...)")
            else:
                print(f"   ⚠ Cert issue returned: {r.status_code} - {r.text[:80]}")
        except Exception as e:
            print(f"   ✗ Failed to issue cert for {payload['skill_name']}: {e}")


async def seed_analytics(client: httpx.AsyncClient) -> None:
    """Track sample analytics events."""
    print("\n📊 Seeding analytics events...")
    for event in ANALYTICS_EVENTS:
        try:
            r = await client.post(f"{BASE_URLS['analytics']}/api/v1/events/track", json=event, timeout=10)
            if r.status_code in (200, 201):
                print(f"   ✓ Tracked event: {event['event_type']} for {event['worker_id']}")
        except Exception as e:
            print(f"   ✗ Failed to track event '{event['event_type']}': {e}")


async def main():
    print("=" * 55)
    print("  reskilling-os Database Seeder")
    print(f"  {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 55)

    async with httpx.AsyncClient() as client:
        # Check services are reachable
        print("\n🔍 Checking service availability...")
        for name, url in BASE_URLS.items():
            try:
                r = await client.get(f"{url}/health", timeout=5)
                status = "✓ healthy" if r.status_code == 200 else f"✗ {r.status_code}"
            except Exception:
                status = "✗ unreachable"
            print(f"   {name:<15} {url:<35} {status}")

        # Seed in order
        await seed_skills(client)
        await seed_workers(client)
        await seed_certs(client)
        await seed_analytics(client)

    print("\n✅ Seeding complete!")
    print("   Visit http://localhost:8001/docs to explore the Skills Assessment API.")


if __name__ == "__main__":
    asyncio.run(main())
