from fastapi import FastAPI, HTTPException, Request, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from typing import List, Optional
import asyncio
from datetime import datetime

# Import models and services
from models.chat import ChatRequest, ChatResponse
from services.chat_service import ChatService

# Create a global instance of ChatService
chat_service = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global chat_service
    # Initialize the chat service when the app starts
    chat_service = ChatService()
    yield
    # Cleanup when the app stops
    chat_service = None

app = FastAPI(
    title="RAG Chat API",
    description="Retrieval-Augmented Generation Chatbot API with streaming support",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(chat_request: ChatRequest):
    """
    Main chat endpoint that processes user queries using RAG
    """
    try:
        # Process the query using the RAG service
        response = await chat_service.process_query(
            question=chat_request.question,
            context=chat_request.context,
            user_id=chat_request.user_id,
            conversation_id=chat_request.conversation_id
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat request: {str(e)}")

@app.post("/chat-stream")
async def chat_stream_endpoint(chat_request: ChatRequest):
    """
    Streaming chat endpoint that returns responses in real-time
    """
    from fastapi.responses import StreamingResponse

    async def generate_stream():
        try:
            async for chunk in chat_service.process_query_streaming(
                question=chat_request.question,
                context=chat_request.context,
                user_id=chat_request.user_id,
                conversation_id=chat_request.conversation_id
            ):
                yield chunk
        except Exception as e:
            yield f"Error: {str(e)}"

    return StreamingResponse(generate_stream(), media_type="text/plain")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now(),
        "services": {
            "qdrant": "connected" if chat_service and chat_service.document_service else "disconnected",
            "gemini": "configured" if chat_service and chat_service.gemini_model else "not configured"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)