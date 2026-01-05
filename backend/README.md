# RAG Chatbot Backend

This is the backend implementation for the RAG (Retrieval-Augmented Generation) Chatbot, built with FastAPI and integrated with Qdrant for vector storage and Google Gemini for both embeddings and chat responses.

## Features

- **FastAPI-based REST API** with streaming capabilities
- **Qdrant integration** for document storage and retrieval
- **Google Gemini API** for both embedding generation and chat responses
- **Streaming responses** for real-time chat experience
- **Proper error handling** and logging
- **Environment-based configuration**

## Architecture

```
backend/
├── main.py                 # FastAPI application with /chat and /chat-stream endpoints
├── models/
│   ├── chat.py             # Chat-related data models
│   └── document.py         # Document/data models
├── services/
│   ├── chat_service.py     # Chat business logic
│   ├── document_service.py # Document processing logic
│   └── embedding_service.py # Embedding generation logic
├── utils/
│   └── auth.py             # Authentication utilities
├── config/
│   └── settings.py         # Configuration management
├── tests/                  # Backend tests
│   ├── test_chat.py
│   └── test_document.py
├── embedd.py              # Script to embed documents into Qdrant
└── requirements.txt        # Python dependencies
```

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Set up environment variables in a `.env` file:
   ```env
   QDRANT_URL=your_qdrant_url
   QDRANT_API_KEY=your_qdrant_api_key
   GEMINI_API_KEY=your_gemini_api_key
   COLLECTION_NAME=text_book
   ```

3. Run the application:
   ```bash
   cd backend
   python main.py
   ```

## API Endpoints

- `POST /chat` - Process a query using RAG and return a complete response
- `POST /chat-stream` - Process a query using RAG with streaming response
- `GET /health` - Health check endpoint

## Embedding Documents

To embed documents from the `docs` directory into Qdrant:

```bash
python embedd.py
```

This will:
1. Load documents from the `docs` directory
2. Generate embeddings using Google Gemini
3. Store them in the Qdrant collection

## Testing

Run the backend tests:

```bash
cd backend
pytest tests/
```

## Configuration

The application uses the following environment variables:

- `QDRANT_URL` - URL for the Qdrant vector database
- `QDRANT_API_KEY` - API key for Qdrant
- `GEMINI_API_KEY` - API key for Google Gemini
- `COLLECTION_NAME` - Name of the Qdrant collection (default: "text_book")
- `GEMINI_MODEL` - Gemini model to use (default: "gemini-1.5-flash")