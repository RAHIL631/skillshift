import os
from typing import Dict, Any, List
from elasticsearch import AsyncElasticsearch
from fastapi import HTTPException

ELASTICSEARCH_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
JOB_INDEX = "skillshift_jobs"
WORKER_INDEX = "skillshift_workers"

# Use async elasticsearch client
es_client = AsyncElasticsearch(
    hosts=[ELASTICSEARCH_URL],
    verify_certs=False,
    request_timeout=15
)

async def setup_elasticsearch():
    """Create indexes if they don't exist with specific mappings."""
    # Define mapping to enable proper text search and nested skill querying
    job_mapping = {
        "mappings": {
            "properties": {
                "id": {"type": "keyword"},
                "employer_id": {"type": "keyword"},
                "title": {"type": "text", "analyzer": "english"},
                "company_name": {"type": "text"},
                "description": {"type": "text", "analyzer": "english"},
                "location": {"type": "text"},
                "remote_type": {"type": "keyword"},
                "salary_min": {"type": "float"},
                "salary_max": {"type": "float"},
                "status": {"type": "keyword"},
                "required_skills": {
                    "type": "nested",
                    "properties": {
                        "skill_name": {"type": "keyword"},
                        "min_proficiency_score": {"type": "float"},
                        "is_required": {"type": "boolean"}
                    }
                }
            }
        }
    }
    
    worker_mapping = {
        "mappings": {
             "properties": {
                 "worker_id": {"type": "keyword"},
                 "display_name": {"type": "text"},
                 "headline": {"type": "text", "analyzer": "english"},
                 "target_roles": {"type": "keyword"},
                 "is_actively_looking": {"type": "boolean"},
                 "verified_skills": {
                     "type": "nested",
                     "properties": {
                         "skill_name": {"type": "keyword"},
                         "score": {"type": "float"}
                     }
                 }
             }
        }
    }

    try:
        if not await es_client.indices.exists(index=JOB_INDEX):
            await es_client.indices.create(index=JOB_INDEX, body=job_mapping)
        if not await es_client.indices.exists(index=WORKER_INDEX):
            await es_client.indices.create(index=WORKER_INDEX, body=worker_mapping)
    except Exception as e:
        print(f"Warning: Elasticsearch connection or setup failed: {e}")

async def index_job_posting(job: dict):
    """Upsert a JobPosting to ES."""
    try:
        await es_client.index(index=JOB_INDEX, id=str(job["id"]), document=job)
    except Exception as e:
        print(f"Failed to index job {job.get('id')}: {e}")

async def index_worker_profile(profile: dict):
    """Upsert a Worker Profile to ES."""
    try:
        await es_client.index(index=WORKER_INDEX, id=str(profile["worker_id"]), document=profile)
    except Exception as e:
        print(f"Failed to index worker {profile.get('worker_id')}: {e}")

async def search_jobs_es(query: str, skill_filters: List[str] = None):
    """Execute full-text and filtered search against ES."""
    try:
        must_clauses = []
        if query:
            must_clauses.append({
                "multi_match": {
                    "query": query,
                    "fields": ["title^3", "company_name^2", "description"],
                    "fuzziness": "AUTO"
                }
            })
            
        if skill_filters:
            # Match jobs requiring any of these specific skills
            skill_bools = []
            for skill in skill_filters:
                 skill_bools.append({
                     "nested": {
                         "path": "required_skills",
                         "query": {
                             "match": {"required_skills.skill_name": skill}
                         }
                     }
                 })
            # Require at least one skill match if filters provided
            must_clauses.append({"bool": {"should": skill_bools, "minimum_should_match": 1}})
            
        must_clauses.append({"match": {"status": "active"}})

        es_query = {"bool": {"must": must_clauses}} if must_clauses else {"match_all": {}}
        
        resp = await es_client.search(index=JOB_INDEX, query=es_query, size=50)
        return [hit["_source"] for hit in resp["hits"]["hits"]]
    except Exception as e:
        print(f"ES search failed: {e}")
        return []
