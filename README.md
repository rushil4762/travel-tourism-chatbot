# Travel Tourism Assistant

An AI-powered Retrieval-Augmented Generation (RAG) chatbot for travel and tourism guidance. It answers user questions strictly from uploaded state tourism PDF guides using local vector search (ChromaDB + Sentence-Transformers) and Groq LLM inference, paired with a dark minimalist React chat interface.

---

## Features

- **Document-Grounded RAG Pipeline**: Automatically extracts text from PDF guides (`backend/data/pdfs/`), splits them into chunks, embeds them with `all-MiniLM-L6-v2`, and stores them in a persistent ChromaDB vectorstore.
- **Strict Tourism-Only Responses**: Answers using retrieved guide context via the Groq Chat Completions API and gracefully handles out-of-scope or missing information.
- **Modern Dark Chat UI**:
  - Clean full-bleed dark interface with collapsible sidebar
  - **Tourism Guides** list loaded dynamically from the backend (`GET /documents`) with click-to-prefill prompts
  - **Recents** conversation history persisted in `localStorage` with switch and delete support
  - Welcome screen with clickable starter destination cards
  - Full GitHub-Flavored Markdown rendering (`react-markdown` + `remark-gfm`) for headings, lists, tables, blockquotes, and code blocks
  - One-click **Copy** button on assistant responses and auto-resizing multi-line composer (`Enter` to send, `Shift + Enter` for a new line)

---

## Tech Stack

### Backend
- **Framework**: FastAPI + Uvicorn
- **Vector Database**: ChromaDB (`PersistentClient`)
- **Embeddings**: `sentence-transformers` (`all-MiniLM-L6-v2`)
- **PDF & Chunking**: `pypdf`, `langchain-text-splitters`, `langchain-core`
- **LLM Provider**: Groq Python SDK (`openai/gpt-oss-120b`)

### Frontend
- **Framework**: React 18 + Vite 5
- **Markdown**: `react-markdown`, `remark-gfm`
- **Styling**: Custom CSS (`frontend/src/styles/App.css`)

---

## Project Structure

```text
travel-tourism-chatbot/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── rag_routes.py         # FastAPI endpoints (/chat, /documents, /ingest, /search, /pdfs/*)
│   │   ├── core/
│   │   │   └── config.py             # Paths, Groq, embedding, and retrieval settings
│   │   ├── schemas/
│   │   │   ├── chat.py               # ChatRequest & ChatResponse models
│   │   │   └── retrieval.py          # Search & Ingest Pydantic models
│   │   ├── services/
│   │   │   ├── embedding_service.py  # SentenceTransformer model loading & embeddings
│   │   │   ├── llm_service.py        # Groq client & tourism prompt template
│   │   │   ├── rag_service.py        # RAG orchestration & PDF preview helpers
│   │   │   └── retriever_service.py  # Auto-ingestion & semantic chunk retrieval
│   │   ├── utils/
│   │   │   ├── pdf_loader.py         # PyPDF extraction & PDF listing
│   │   │   ├── text_splitter.py      # RecursiveCharacterTextSplitter helpers
│   │   │   └── vectorstore.py        # ChromaDB client, upsert & query helpers
│   │   └── main.py                   # FastAPI app & CORS configuration
│   ├── data/
│   │   ├── pdfs/                     # Tourism PDF guides (goa, gujarat, kerala, punjab, rajasthan)
│   │   └── vectorstore/              # Persisted ChromaDB storage
│   ├── .env.example
│   ├── main.py                       # Uvicorn entrypoint (`uvicorn main:app`)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Avatar.jsx
│   │   │   ├── ChatArea.jsx          # Message stream, welcome cards & composer host
│   │   │   ├── ChatHeader.jsx        # Top bar with title, status badge & New chat button
│   │   │   ├── ChatInput.jsx         # Auto-resizing pill input composer
│   │   │   ├── MessageBubble.jsx     # Markdown bot prose, user pill & copy button
│   │   │   ├── Sidebar.jsx           # Guides list, Recents history & status footer
│   │   │   └── TypingIndicator.jsx
│   │   ├── services/
│   │   │   └── api.js                # Fetch wrappers for /chat and /documents
│   │   ├── styles/
│   │   │   └── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- A **Groq API Key** from [console.groq.com](https://console.groq.com)

---

## Setup & Installation

### 1. Backend Setup

```powershell
cd backend
python -m venv venv

# Windows PowerShell
.\venv\Scripts\Activate.ps1

# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example`:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
GROQ_TEMPERATURE=0.2

TOP_K=10
SIMILARITY_THRESHOLD=0.30
MAX_DISTANCE=1.2
```

> Make sure `GROQ_MODEL` matches a chat model enabled on your Groq account.

Start the FastAPI server:

```powershell
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000` (interactive Swagger docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the Vite development server:

```powershell
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/chat` | Accepts `{ "message": "..." }` and returns `{ "query", "answer", "sources", "retrieved_chunks" }` |
| `GET` | `/documents` | Lists available `.pdf` filenames in `backend/data/pdfs/` |
| `POST` | `/ingest` | Extracts, chunks, embeds, and upserts all PDFs into ChromaDB |
| `POST` | `/search` | Semantic search over stored chunks (`{ "query": "..." }`) |
| `GET` | `/pdfs/read` | Returns page count, character count, and text preview per PDF |
| `GET` | `/pdfs/chunks` | Returns total chunk count and sample chunks |

---

## Adding More Tourism Guides

1. Place additional `.pdf` files inside `backend/data/pdfs/`.
2. Trigger re-ingestion by calling `POST http://127.0.0.1:8000/ingest` (or via Swagger UI at `/docs`).
3. Refresh the frontend to see the new guides in the **Tourism Guides** sidebar.

---

## Production Build (Frontend)

```powershell
cd frontend
npm run build
```

Static production assets are output to `frontend/dist/`.
