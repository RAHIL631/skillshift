from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
import uuid
from datetime import datetime

router = APIRouter()


class ContentItem(BaseModel):
    content_id: str
    title: str
    type: str  # video, article, quiz, project
    skill: str
    duration_minutes: int
    provider: str
    url: str
    thumbnail_url: Optional[str] = None
    tags: List[str] = []
    rating: float = 0.0
    is_premium: bool = False


class ContentProgress(BaseModel):
    worker_id: str
    content_id: str
    progress_percent: float
    completed: bool = False
    last_accessed: datetime = None


CONTENT_DB = [
    ContentItem(content_id="v001", title="Intro to Machine Learning", type="video", skill="Machine Learning",
                duration_minutes=45, provider="YouTube", url="https://youtube.com/ml-intro",
                tags=["ml", "beginner", "python"], rating=4.8),
    ContentItem(content_id="a001", title="Understanding Neural Networks", type="article", skill="Deep Learning",
                duration_minutes=20, provider="Towards Data Science", url="https://towardsdatascience.com/nn",
                tags=["deep learning", "neural networks"], rating=4.5),
    ContentItem(content_id="q001", title="Python Basics Quiz", type="quiz", skill="Python",
                duration_minutes=15, provider="Reskilling OS", url="/quiz/python-basics",
                tags=["python", "assessment"], rating=4.0),
    ContentItem(content_id="p001", title="Build a REST API with FastAPI", type="project", skill="Backend Development",
                duration_minutes=120, provider="Reskilling OS", url="/projects/fastapi-rest",
                tags=["fastapi", "python", "api"], rating=4.9, is_premium=True),
    ContentItem(content_id="v002", title="Docker for Beginners", type="video", skill="Docker",
                duration_minutes=60, provider="Fireship", url="https://youtube.com/docker-beginner",
                tags=["docker", "devops", "containers"], rating=4.7),
]


@router.get("/", response_model=List[ContentItem])
async def list_content(
    skill: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    is_premium: Optional[bool] = Query(None),
):
    """List available content with optional filters."""
    results = CONTENT_DB
    if skill:
        results = [c for c in results if skill.lower() in c.skill.lower()]
    if type:
        results = [c for c in results if c.type == type]
    if is_premium is not None:
        results = [c for c in results if c.is_premium == is_premium]
    return results


@router.get("/{content_id}", response_model=ContentItem)
async def get_content(content_id: str):
    """Get a specific content item by ID."""
    item = next((c for c in CONTENT_DB if c.content_id == content_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Content not found")
    return item


@router.post("/progress", response_model=ContentProgress)
async def update_progress(payload: ContentProgress):
    """Update a worker's progress on a content item."""
    # In production, persist to DB
    payload.last_accessed = datetime.utcnow()
    return payload
