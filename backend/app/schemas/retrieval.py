"""Schemas for retrieval APIs."""

from typing import List

from pydantic import BaseModel, Field


class SearchRequest(BaseModel):
    """Search request payload."""
    query: str = Field(..., min_length=1)


class SearchResult(BaseModel):
    """Single search result with metadata and score."""
    content: str
    source: str
    chunk_id: str
    score: float


class SearchResponse(BaseModel):
    """Search response payload."""
    query: str
    results: List[SearchResult]


class IngestResponse(BaseModel):
    """Ingest response payload."""
    status: str
    total_documents: int
    total_chunks: int
