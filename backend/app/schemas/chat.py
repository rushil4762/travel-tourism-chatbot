from typing import Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        description="User tourism query",
    )


class ChatResponse(BaseModel):
    query: str
    answer: str
    sources: list[str]
    retrieved_chunks: list[dict[str, Any]]