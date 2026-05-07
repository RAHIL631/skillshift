from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from app.routes import content


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="Content Delivery Service",
    description="Manages and delivers learning content, courses, and resources.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(content.router, prefix="/api/v1/content", tags=["Content"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "service": "content-delivery", "version": "1.0.0"}
