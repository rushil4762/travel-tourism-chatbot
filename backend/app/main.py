"""FastAPI application entrypoint."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.rag_routes import router as rag_router

app = FastAPI(title="Travel Tourism RAG Debug API")

# Allow the frontend dev server to call the API.
app.add_middleware(
	CORSMiddleware,
	allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
	allow_methods=["*"],
	allow_headers=["*"],
)

app.include_router(rag_router)
