"""ChromaDB helpers for storing and searching chunks."""

import logging
from functools import lru_cache
from typing import Any, Dict, List

import chromadb
from fastapi import HTTPException, status
from langchain_core.documents import Document

from app.core.config import COLLECTION_NAME, SIMILARITY_THRESHOLD, VECTORSTORE_DIR, TOP_K

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _get_client() -> chromadb.PersistentClient:
    """Create a cached Chroma client."""
    try:
        # Make sure the storage folder exists.
        VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)
        return chromadb.PersistentClient(path=str(VECTORSTORE_DIR))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to initialize vectorstore client: {exc}",
        )


@lru_cache(maxsize=1)
def _get_collection() -> Any:
    """Get the collection used for tourism chunks."""
    client = _get_client()
    try:
        return client.get_or_create_collection(name=COLLECTION_NAME)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load vectorstore collection: {exc}",
        )


def _build_chunk_ids(chunks: List[Document]) -> List[str]:
    """Build stable ids so re-ingest updates the same chunks."""
    ids: List[str] = []
    for doc in chunks:
        source = str(doc.metadata.get("source", "unknown"))
        chunk_id = str(doc.metadata.get("chunk_id", "0"))
        ids.append(f"{source}-{chunk_id}".replace(" ", "_"))
    return ids


def add_chunks(chunks: List[Document], embeddings: List[List[float]]) -> int:
    """Store chunks and embeddings in ChromaDB."""
    if len(chunks) != len(embeddings):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Chunks and embeddings count mismatch",
        )

    collection = _get_collection()
    texts = [doc.page_content for doc in chunks]
    metadatas = [doc.metadata for doc in chunks]
    ids = _build_chunk_ids(chunks)

    try:
        # Upsert lets us re-ingest without duplicates.
        collection.upsert(
            documents=texts,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids,
        )
        logger.info("Stored %s chunks in vectorstore", len(texts))
        return len(texts)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to store chunks: {exc}",
        )


def query_chunks(query_embedding: List[float], top_k: int = TOP_K) -> List[Dict[str, Any]]:
    """Query ChromaDB and return only relevant chunks."""
    collection = _get_collection()

    try:
        if collection.count() == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vectorstore is empty. Please ingest documents first.",
            )

        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            include=["documents", "metadatas", "distances"],
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Vectorstore query failed: {exc}",
        )

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    filtered_results: List[Dict[str, Any]] = []
    for document, metadata, distance in zip(documents, metadatas, distances):
        similarity_score = 1 - float(distance)
        if SIMILARITY_THRESHOLD > 0 and similarity_score < SIMILARITY_THRESHOLD:
            # Skip weak matches when thresholding is enabled.
            continue

        filtered_results.append(
            {
                "content": document,
                "source": metadata.get("source", ""),
                "chunk_id": metadata.get("chunk_id", ""),
                "score": round(similarity_score, 4),
            }
        )

    return filtered_results


def get_collection_count() -> int:
    """Return the number of stored chunks in ChromaDB."""
    collection = _get_collection()

    try:
        return collection.count()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to read vectorstore count: {exc}",
        )