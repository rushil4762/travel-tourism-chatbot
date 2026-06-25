"""Retrieval helpers for the RAG pipeline."""

import logging
from typing import Any, Dict, List

from fastapi import HTTPException, status

from app.core.config import PDF_DIR, TOP_K
from app.services.embedding_service import generate_embedding, generate_embeddings
from app.utils.pdf_loader import read_pdfs
from app.utils.text_splitter import split_into_chunks
from app.utils.vectorstore import add_chunks, get_collection_count, query_chunks

logger = logging.getLogger(__name__)


def ingest_documents(documents: List[Dict[str, Any]]) -> int:
    """Split documents, embed them, and store in ChromaDB."""
    # Keep chunk order aligned with embeddings.
    chunks = split_into_chunks(documents)
    embeddings = generate_embeddings([chunk.page_content for chunk in chunks])
    return add_chunks(chunks, embeddings)


def ingest_from_pdfs() -> Dict[str, Any]:
    """Ingest PDFs from disk and return counts."""
    try:
        documents = read_pdfs(PDF_DIR)
        if not documents:
            return {
                "status": "success",
                "total_documents": 0,
                "total_chunks": 0,
            }

        stored = ingest_documents(documents)
        logger.info("Stored %s chunks during ingest", stored)
        return {
            "status": "success",
            "total_documents": len(documents),
            "total_chunks": stored,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Ingest failed: {exc}",
        )


def _auto_ingest_if_empty() -> None:
    """Auto-ingest PDFs when the vectorstore is empty."""
    try:
        if get_collection_count() > 0:
            return

        logger.info("Vectorstore empty, ingesting PDFs")
        documents = read_pdfs(PDF_DIR)
        if not documents:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No PDFs found to ingest.",
            )
        stored = ingest_documents(documents)
        logger.info("Stored %s chunks during auto-ingest", stored)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to auto-ingest documents: {exc}",
        )


def retrieve_chunks(query: str, top_k: int = TOP_K) -> Dict[str, Any]:
    """Run semantic search for a user query."""
    if not query or not query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query is required",
        )

    _auto_ingest_if_empty()

    logger.info("Retrieval query: %s", query)
    try:
        embedding = generate_embedding(query)
        results = query_chunks(embedding, top_k=top_k)
        logger.info("Retrieved %s chunks", len(results))
        return {"query": query, "results": results}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Retrieval failed: {exc}",
        )
