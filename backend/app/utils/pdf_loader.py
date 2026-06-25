"""PDF loading helpers."""

from pathlib import Path
from typing import Any, Dict, List
import logging

from pypdf import PdfReader

logger = logging.getLogger(__name__)


def read_pdfs(pdf_dir: Path) -> List[Dict[str, Any]]:
    """Extract text and metadata from PDFs in a folder."""
    if not pdf_dir.exists():
        return []

    pdf_files = sorted(pdf_dir.glob("*.pdf"))
    documents: List[Dict[str, Any]] = []

    for pdf_path in pdf_files:
        try:
            reader = PdfReader(str(pdf_path))
            pages_text = []
            for page in reader.pages:
                page_text = page.extract_text() or ""
                pages_text.append(page_text)

            # Keep a short preview for debug endpoints.
            full_text = "\n".join(pages_text)
            documents.append(
                {
                    "filename": pdf_path.name,
                    "pages": len(reader.pages),
                    "characters": len(full_text),
                    "preview": full_text[:300],
                    "text": full_text,
                }
            )
        except Exception as exc:
            logger.warning("Failed to read PDF %s: %s", pdf_path.name, exc)
            continue

    return documents


def list_pdf_names(pdf_dir: Path) -> List[str]:
    """Return sorted PDF file names from a folder."""
    if not pdf_dir.exists():
        return []

    return sorted([path.name for path in pdf_dir.glob("*.pdf")])
