"""API routes for PDF debug endpoints."""

from fastapi import APIRouter

from app.services.rag_service import get_pdf_chunk_response, get_pdf_read_response

router = APIRouter(tags=["RAG"])


@router.get("/pdfs/read")
def read_pdfs() -> dict:
	"""Read PDFs and return basic metadata and previews."""
	return get_pdf_read_response()


@router.get("/pdfs/chunks")
def get_chunks() -> dict:
	"""Split PDFs into chunks and return sample chunks."""
	return get_pdf_chunk_response()
