"""Business logic for PDF debug APIs."""

from typing import Any, Dict, List

from fastapi import HTTPException, status

from app.core.config import PDF_DIR
from app.utils.pdf_loader import read_pdfs
from app.utils.text_splitter import split_into_chunks


def get_pdf_read_response() -> Dict[str, Any]:
	"""Prepare the response for GET /pdfs/read."""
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
				"pages": int(doc.get("pages", "0")),
				"characters": int(doc.get("characters", "0")),
				"preview": doc.get("preview", ""),
			}
		)

	return {
		"total_documents": len(response_docs),
		"documents": response_docs,
	}


def get_pdf_chunk_response() -> Dict[str, Any]:
	"""Prepare the response for GET /pdfs/chunks."""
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
				"chunk_id": idx,
				"content": content,
			}
		)

	return {
		"total_chunks": len(chunked_docs),
		"sample_chunks": sample_chunks,
	}
