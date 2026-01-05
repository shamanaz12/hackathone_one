import logging
from typing import List
from qdrant_client import AsyncQdrantClient
from qdrant_client.http import models
from config.settings import settings
from models.document import Document, DocumentChunk
import urllib.parse


logger = logging.getLogger(__name__)


class DocumentService:
    def __init__(self):
        # Parse the Qdrant URL to extract components
        parsed_url = urllib.parse.urlparse(settings.qdrant_url)

        # Initialize Qdrant client using the URL from environment
        self.qdrant_client = AsyncQdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key,
            https=True  # Since the URL is https
        )
        self.collection_name = settings.qdrant_collection_name
        # Ensure the collection exists
        self._initialize_collection()
    
    async def _initialize_collection(self):
        """
        Initialize the Qdrant collection if it doesn't exist
        """
        try:
            # Check if collection exists
            await self.qdrant_client.get_collection(self.collection_name)
        except:
            # Create collection if it doesn't exist
            await self.qdrant_client.create_collection(
                collection_name=self.collection_name,
                vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE)  # Google embedding-001 produces 768-dim vectors
            )
            logger.info(f"Created Qdrant collection: {self.collection_name}")
    
    async def add_document(self, document: Document) -> bool:
        """
        Add a document to the vector database
        """
        try:
            # Add document to Qdrant
            await self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    models.PointStruct(
                        id=document.id,
                        vector=document.embedding or [],
                        payload={
                            "title": document.title,
                            "content": document.content,
                            "source": document.source,
                            "metadata": document.metadata
                        }
                    )
                ]
            )
            return True
        except Exception as e:
            logger.error(f"Error adding document: {str(e)}")
            return False
    
    async def search_documents(self, query_embedding: List[float], top_k: int = 5) -> List[Document]:
        """
        Search for documents similar to the query embedding
        """
        try:
            results = await self.qdrant_client.search(
                collection_name=self.collection_name,
                query_vector=query_embedding,
                limit=top_k
            )
            
            documents = []
            for result in results:
                payload = result.payload
                doc = Document(
                    id=result.id,
                    title=payload.get("title", ""),
                    content=payload.get("content", ""),
                    source=payload.get("source", ""),
                    metadata=payload.get("metadata", {}),
                    embedding=result.vector
                )
                documents.append(doc)
            
            return documents
        except Exception as e:
            logger.error(f"Error searching documents: {str(e)}")
            return []
    
    async def delete_document(self, document_id: str) -> bool:
        """
        Delete a document from the vector database
        """
        try:
            await self.qdrant_client.delete(
                collection_name=self.collection_name,
                points_selector=models.PointIdsList(
                    points=[document_id]
                )
            )
            return True
        except Exception as e:
            logger.error(f"Error deleting document: {str(e)}")
            return False