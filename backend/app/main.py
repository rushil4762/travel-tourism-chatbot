"""FastAPI application entrypoint."""

from fastapi import FastAPI

from app.api.rag_routes import router as rag_router

app = FastAPI(title="Travel Tourism RAG Debug API")

# Register API routes
app.include_router(rag_router)
