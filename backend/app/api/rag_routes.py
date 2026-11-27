"""API routes for PDF utilities and retrieval."""

import logging

from fastapi import APIRouter, HTTPException

from app.core.config import PDF_DIR
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.retrieval import IngestResponse, SearchRequest, SearchResponse
from app.services.rag_service import (
    generate_rag_response,
    get_pdf_chunk_response,
    get_pdf_read_response,
)
from app.services.retriever_service import ingest_from_pdfs, retrieve_chunks
from app.utils.pdf_loader import list_pdf_names

logger = logging.getLogger(__name__)
router = APIRouter(tags=["RAG"])


@router.get("/pdfs/read")
def read_pdfs() -> dict:
    """Preview PDF metadata."""
    return get_pdf_read_response()


@router.get("/pdfs/chunks")
def get_chunks() -> dict:
    """Preview a few chunks."""
    return get_pdf_chunk_response()


@router.get("/documents")
def list_documents() -> list[str]:
    """List available PDF document names."""
    return list_pdf_names(PDF_DIR)


@router.post("/ingest", response_model=IngestResponse)
def ingest() -> IngestResponse:
    """Ingest PDFs into the vectorstore."""
    return ingest_from_pdfs()


@router.post("/search", response_model=SearchResponse)
def search(payload: SearchRequest) -> SearchResponse:
    """Semantic search over stored chunks."""
    return retrieve_chunks(payload.query)


@router.post(
    "/chat",
    response_model=ChatResponse,
)
async def chat(
    request: ChatRequest,
):
    """Generate a tourism chatbot response."""
    try:
        return generate_rag_response(request.message)
    except HTTPException:
        raise
    except Exception as error:
        logger.exception("Error handling /chat request")
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


