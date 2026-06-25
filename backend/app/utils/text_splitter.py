"""Text chunking helpers."""

from typing import Dict, List

from fastapi import HTTPException
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


def split_into_chunks(
    documents: List[Dict[str, str]],
    chunk_size: int = 1000,
    chunk_overlap: int = 200,
) -> List[Document]:
    """Split documents into chunks with source metadata."""
    if not documents:
        raise HTTPException(
            status_code=400,
            detail="No documents provided for splitting",
        )

    try:
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )

        chunked_docs: List[Document] = []
        for doc in documents:
            try:
                text = doc.get("text", "")
                source = doc.get("filename", "unknown")
                if not text.strip():
                    continue

                for chunk_id, chunk in enumerate(splitter.split_text(text)):
                    chunked_docs.append(
                        Document(
                            page_content=chunk,
                            metadata={"source": source, "chunk_id": str(chunk_id)},
                        )
                    )
            except Exception as exc:
                raise HTTPException(
                    status_code=500,
                    detail=(
                        "Error splitting document "
                        f"'{doc.get('filename', 'unknown')}': {exc}"
                    ),
                )

        if not chunked_docs:
            raise HTTPException(
                status_code=400,
                detail="No chunks were created. All documents may be empty.",
            )

        return chunked_docs

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Document splitting failed: {exc}",
        )
