"""PDF loading utilities."""

from pathlib import Path
from typing import Dict, List

from pypdf import PdfReader


def read_pdfs(pdf_dir: Path) -> List[Dict[str, str]]:
	"""Read PDFs from a folder and return content with metadata."""
	if not pdf_dir.exists():
		return []

	pdf_files = sorted(pdf_dir.glob("*.pdf"))
	documents: List[Dict[str, str]] = []

	for pdf_path in pdf_files:
		try:
			reader = PdfReader(str(pdf_path))
			pages_text = []
			for page in reader.pages:
				page_text = page.extract_text() or ""
				pages_text.append(page_text)

			full_text = "\n".join(pages_text)
			documents.append(
				{
					"filename": pdf_path.name,
					"pages": str(len(reader.pages)),
					"characters": str(len(full_text)),
					"preview": full_text[:300],
					"text": full_text,
				}
			)
		except Exception:
			# Skip unreadable PDFs while continuing to process others.
			continue

	return documents
