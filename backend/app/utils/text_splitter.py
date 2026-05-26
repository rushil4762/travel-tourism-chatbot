"""Text chunking utilities."""

from typing import Dict, List

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


def split_into_chunks(
	documents: List[Dict[str, str]],
	chunk_size: int = 1000,
	chunk_overlap: int = 200,
) -> List[Document]:
	"""Split documents into chunks while preserving source metadata."""
	splitter = RecursiveCharacterTextSplitter(
		chunk_size=chunk_size,
		chunk_overlap=chunk_overlap,
	)

	chunked_docs: List[Document] = []
	for doc in documents:
		text = doc.get("text", "")
		source = doc.get("filename", "unknown")
		for chunk in splitter.split_text(text):
			chunked_docs.append(Document(page_content=chunk, metadata={"source": source}))

	return chunked_docs
