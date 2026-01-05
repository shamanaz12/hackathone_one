import logging
from typing import List
from config.settings import settings
import google.genai as genai


logger = logging.getLogger(__name__)


class EmbeddingService:
    def __init__(self):
        # Create the Google GenAI client with the API key
        self.client = genai.Client(api_key=settings.gemini_api_key)
        # Use the embedding model
        self.model = "embedding-001"

    async def generate_embedding(self, text: str) -> List[float]:
        """
        Generate embedding vector for the given text using Google's Gemini
        """
        try:
            # The embedding generation is synchronous in the Google library
            # So we'll call it directly without async/await
            response = self.client.models.embed_content(
                model=self.model,
                content=text,
                task_type="RETRIEVAL_QUERY"  # or "RETRIEVAL_DOCUMENT" for documents
            )
            return response['embedding']
        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            raise

    async def generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for a batch of texts
        """
        try:
            embeddings = []
            for text in texts:
                embedding = await self.generate_embedding(text)
                embeddings.append(embedding)
            return embeddings
        except Exception as e:
            logger.error(f"Error generating batch embeddings: {str(e)}")
            raise