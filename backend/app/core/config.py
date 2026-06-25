"""Centralized paths and app configuration."""

import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
PDF_DIR = DATA_DIR / "pdfs"
VECTORSTORE_DIR = DATA_DIR / "vectorstore"

# Vectorstore settings
MODEL_NAME = "all-MiniLM-L6-v2"
COLLECTION_NAME = "travel_tourism_chunks"

# Groq settings
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_TEMPERATURE = float(os.getenv("GROQ_TEMPERATURE", "0.2"))

# Retrieval settings
TOP_K = 15
SIMILARITY_THRESHOLD = 0.0
MAX_DISTANCE = 999