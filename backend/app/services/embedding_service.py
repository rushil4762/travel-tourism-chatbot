"""Embedding helpers for retrieval."""

import logging
from functools import lru_cache
from typing import List

from fastapi import HTTPException, status
from sentence_transformers import SentenceTransformer

from app.core.config import MODEL_NAME

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _get_model() -> SentenceTransformer:
    """Load the embedding model once and reuse it."""
    try:
        return SentenceTransformer(MODEL_NAME)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load embedding model: {exc}",
        )


def generate_embedding(text: str) -> List[float]:
    """Create an embedding for one text input."""
    if not text or not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text is required for embedding",
        )

    logger.info("Generating embedding for query")
    model = _get_model()
    try:
        return model.encode([text], normalize_embeddings=True)[0].tolist()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Embedding generation failed: {exc}",
        )


def generate_embeddings(texts: List[str]) -> List[List[float]]:
    """Create embeddings for a list of texts."""
    if not texts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Texts are required for embedding",
        )

    logger.info("Generating embeddings for %s chunks", len(texts))
    model = _get_model()
    try:
        return model.encode(texts, normalize_embeddings=True).tolist()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch embedding generation failed: {exc}",
        )
