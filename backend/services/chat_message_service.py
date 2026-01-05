import logging
from typing import List
from qdrant_client import AsyncQdrantClient
from qdrant_client.http import models
from config.settings import settings
from datetime import datetime
import uuid
import urllib.parse


logger = logging.getLogger(__name__)


class ChatMessageService:
    def __init__(self):
        # Parse the Qdrant URL to extract components
        parsed_url = urllib.parse.urlparse(settings.qdrant_url)

        # Initialize Qdrant client using the URL from environment
        self.qdrant_client = AsyncQdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key,
            https=True  # Since the URL is https
        )
        
        # Use a separate collection for chat messages
        self.chat_collection_name = "chat_vectors"
        # Ensure the collection exists
        self._initialize_collection()

    async def _initialize_collection(self):
        """
        Initialize the Qdrant collection for chat messages if it doesn't exist
        """
        try:
            # Check if collection exists
            await self.qdrant_client.get_collection(self.chat_collection_name)
        except:
            # Create collection if it doesn't exist
            # Using 768 dimensions to match Google's embedding-001 model
            await self.qdrant_client.create_collection(
                collection_name=self.chat_collection_name,
                vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE)
            )
            logger.info(f"Created Qdrant collection for chat messages: {self.chat_collection_name}")

    async def store_message(self, chat_id: str, message: str, sender: str, timestamp: datetime = None) -> bool:
        """
        Store a chat message in the vector database
        """
        try:
            if timestamp is None:
                timestamp = datetime.now()
            
            # Generate embedding for the message
            from services.embedding_service import EmbeddingService
            embedding_service = EmbeddingService()
            message_embedding = await embedding_service.generate_embedding(message)
            
            # Create a unique ID for this message
            message_id = str(uuid.uuid4())
            
            # Add message to Qdrant
            await self.qdrant_client.upsert(
                collection_name=self.chat_collection_name,
                points=[
                    models.PointStruct(
                        id=message_id,
                        vector=message_embedding,
                        payload={
                            "chat_id": chat_id,
                            "message": message,
                            "sender": sender,
                            "timestamp": timestamp.isoformat()
                        }
                    )
                ]
            )
            return True
        except Exception as e:
            logger.error(f"Error storing chat message: {str(e)}")
            return False

    async def search_chat_history(self, query_embedding: List[float], chat_id: str = None, top_k: int = 10) -> List[dict]:
        """
        Search for chat messages similar to the query embedding
        """
        try:
            # Prepare filters if chat_id is provided
            filters = None
            if chat_id:
                filters = models.Filter(
                    must=[
                        models.FieldCondition(
                            key="chat_id",
                            match=models.MatchValue(value=chat_id)
                        )
                    ]
                )
            
            results = await self.qdrant_client.search(
                collection_name=self.chat_collection_name,
                query_vector=query_embedding,
                limit=top_k,
                query_filter=filters
            )

            messages = []
            for result in results:
                payload = result.payload
                message = {
                    "id": result.id,
                    "chat_id": payload.get("chat_id", ""),
                    "message": payload.get("message", ""),
                    "sender": payload.get("sender", ""),
                    "timestamp": payload.get("timestamp", ""),
                    "similarity_score": result.score
                }
                messages.append(message)

            return messages
        except Exception as e:
            logger.error(f"Error searching chat history: {str(e)}")
            return []

    async def get_chat_history(self, chat_id: str, limit: int = 50) -> List[dict]:
        """
        Retrieve chat history for a specific chat session
        """
        try:
            # Filter for messages with specific chat_id
            filters = models.Filter(
                must=[
                    models.FieldCondition(
                        key="chat_id",
                        match=models.MatchValue(value=chat_id)
                    )
                ]
            )
            
            # Retrieve points from Qdrant
            results = await self.qdrant_client.scroll(
                collection_name=self.chat_collection_name,
                scroll_filter=filters,
                limit=limit,
                with_payload=True,
                with_vectors=False
            )

            messages = []
            for result in results[0]:  # Results come as (records, next_page_offset)
                payload = result.payload
                message = {
                    "id": result.id,
                    "chat_id": payload.get("chat_id", ""),
                    "message": payload.get("message", ""),
                    "sender": payload.get("sender", ""),
                    "timestamp": payload.get("timestamp", "")
                }
                messages.append(message)

            # Sort messages by timestamp
            messages.sort(key=lambda x: x["timestamp"])
            return messages
        except Exception as e:
            logger.error(f"Error retrieving chat history: {str(e)}")
            return []

    async def delete_chat_history(self, chat_id: str) -> bool:
        """
        Delete all messages for a specific chat session
        """
        try:
            # Filter for messages with specific chat_id
            filters = models.Filter(
                must=[
                    models.FieldCondition(
                        key="chat_id",
                        match=models.MatchValue(value=chat_id)
                    )
                ]
            )
            
            # Delete points from Qdrant
            await self.qdrant_client.delete(
                collection_name=self.chat_collection_name,
                points_selector=models.FilterSelector(filter=filters)
            )
            return True
        except Exception as e:
            logger.error(f"Error deleting chat history: {str(e)}")
            return False