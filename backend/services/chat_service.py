import logging
from typing import Optional, AsyncGenerator
from config.settings import settings
from models.chat import ChatRequest, ChatResponse
from models.document import DocumentQuery
from services.embedding_service import EmbeddingService
from services.document_service import DocumentService
import google.genai as genai
from datetime import datetime


logger = logging.getLogger(__name__)


class ChatService:
    def __init__(self):
        # Create the Google GenAI client with the API key
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.gemini_model_name = settings.gemini_model
        self.embedding_service = EmbeddingService()
        self.document_service = DocumentService()

        # Store Gemini API key for potential use
        self.gemini_api_key = settings.gemini_api_key

    async def process_query(self, question: str, context: Optional[str] = None, user_id: Optional[str] = None, conversation_id: Optional[str] = None):
        """
        Process a user query using RAG (Retrieval-Augmented Generation)
        """
        try:
            # Generate embedding for the question
            query_embedding = await self.embedding_service.generate_embedding(question)

            # Retrieve relevant documents
            relevant_docs = await self.document_service.search_documents(
                query_embedding,
                top_k=5
            )

            # Prepare context from retrieved documents
            context_text = "\n\n".join([doc.content for doc in relevant_docs])

            # Create the full prompt with context
            full_context = f"Context:\n{context_text}\n\nQuestion: {question}"
            if context:
                full_context = f"Additional context: {context}\n\n{full_context}"

            # Generate response using Google Gemini
            response = await self.client.aio.generative_models.generate_content(
                model=self.gemini_model_name,
                contents=full_context,
                generation_config={
                    "temperature": 0.7,
                    "max_output_tokens": 2048,
                }
            )

            # Extract the response content
            answer = response.text

            # Return a response object with the answer and sources
            sources = [doc.source for doc in relevant_docs]

            # Generate a new conversation ID if not provided
            if not conversation_id:
                conversation_id = f"conv_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

            return ChatResponse(
                response=answer,
                sources=sources,
                conversation_id=conversation_id,
                timestamp=datetime.now()
            )

        except Exception as e:
            logger.error(f"Error processing query: {str(e)}")
            raise

    async def process_query_streaming(self, question: str, context: Optional[str] = None, user_id: Optional[str] = None, conversation_id: Optional[str] = None) -> AsyncGenerator[str, None]:
        """
        Process a user query using RAG with streaming response
        """
        try:
            # Generate embedding for the question
            query_embedding = await self.embedding_service.generate_embedding(question)

            # Retrieve relevant documents
            relevant_docs = await self.document_service.search_documents(
                query_embedding,
                top_k=5
            )

            # Prepare context from retrieved documents
            context_text = "\n\n".join([doc.content for doc in relevant_docs])

            # Create the full prompt with context
            full_context = f"Context:\n{context_text}\n\nQuestion: {question}"
            if context:
                full_context = f"Additional context: {context}\n\n{full_context}"

            # Generate response using Google Gemini
            response = await self.client.aio.models.generate_content(
                model=self.gemini_model_name,
                contents=full_context,
                generation_config={
                    "temperature": 0.7,
                    "max_output_tokens": 2048,
                },
                stream=True  # Enable streaming
            )

            # First, send the sources as a special message
            sources = [doc.source for doc in relevant_docs]
            yield f"__SOURCES__:{sources}\n"

            # Yield response chunks as they arrive
            async for chunk in response:
                yield chunk.text

        except Exception as e:
            logger.error(f"Error processing streaming query: {str(e)}")
            raise