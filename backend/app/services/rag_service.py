"""RAG response helpers and PDF debug utilities."""

from typing import Any, Dict, List

from fastapi import HTTPException, status

from app.core.config import PDF_DIR
from app.services.llm_service import generate_answer
from app.services.retriever_service import retrieve_chunks
from app.utils.pdf_loader import read_pdfs
from app.utils.text_splitter import split_into_chunks


def generate_rag_response(query: str) -> Dict[str, Any]:
    """Build the final chat response using retrieved context."""
    retrieval_response = retrieve_chunks(query)
    retrieved_chunks = retrieval_response.get("results", [])

    if not retrieved_chunks:
        return {
            "query": query,
            "answer": "I could not find relevant tourism information.",
            "sources": [],
            "retrieved_chunks": [],
        }

    # Build a plain-text context block for the LLM.
    context = "\n\n".join(
        chunk.get("content", "") if isinstance(chunk, dict) else str(chunk)
        for chunk in retrieved_chunks
    )
    answer = generate_answer(query, context)

    sources = list(
        {
            chunk.get("source")
            for chunk in retrieved_chunks
            if isinstance(chunk, dict) and chunk.get("source")
        }
    )

    return {
        "query": query,
        "answer": answer,
        "sources": sources,
        "retrieved_chunks": retrieved_chunks,
    }


def get_pdf_read_response() -> Dict[str, Any]:
    """Load PDFs and return metadata for quick inspection."""
    try:
        documents = read_pdfs(PDF_DIR)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to read PDFs: {exc}",
        )

    if not documents:
        return {"total_documents": 0, "documents": []}

    response_docs: List[Dict[str, Any]] = []
    for doc in documents:
        response_docs.append(
            {
                "filename": doc.get("filename", ""),
                "pages": doc.get("pages", 0),
                "characters": doc.get("characters", 0),
                "preview": doc.get("preview", ""),
            }
        )

    return {
        "total_documents": len(response_docs),
        "documents": response_docs,
    }


def get_pdf_chunk_response() -> Dict[str, Any]:
    """Split PDFs and return a small chunk preview."""
    try:
        documents = read_pdfs(PDF_DIR)
        chunked_docs = split_into_chunks(documents)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to split PDFs: {exc}",
        )

    if not chunked_docs:
        return {"total_chunks": 0, "sample_chunks": []}

    sample_chunks = []
    for idx, doc in enumerate(chunked_docs[:5], start=1):
        content = doc.page_content[:500]
        sample_chunks.append(
            {
                "file_name": doc.metadata.get("source", ""),
                "chunk_id": doc.metadata.get("chunk_id", str(idx)),
                "content": content,
            }
        )

    return {
        "total_chunks": len(chunked_docs),
        "sample_chunks": sample_chunks,
    }
