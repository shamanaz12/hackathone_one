from qdrant_client import QdrantClient
from qdrant_client.local.qdrant_local import QdrantLocal
from qdrant_client.http import models
import numpy as np


def get_mock_embedding(text: str):
    """
    Generate a mock embedding for the text.
    """
    embedding = [0.0] * 1536
    for i, char in enumerate(text[:100]):  # Use first 100 characters
        embedding[i % 1536] += ord(char) / 1536.0
    
    # Normalize the embedding
    norm = sum(x**2 for x in embedding) ** 0.5
    if norm > 0:
        embedding = [x / norm for x in embedding]
    
    return embedding


# Initialize local Qdrant client
client_qdrant = QdrantLocal(location="./qdrant_data")

collection_name = "text_book"

# Get collection info
try:
    collection_info = client_qdrant.get_collection(collection_name)
    print(f"Collection '{collection_name}' exists")
    print(f"Points count: {collection_info.points_count}")
    
    # Try to search for a sample query
    sample_query = "Physical AI and Humanoid Robotics"
    query_embedding = get_mock_embedding(sample_query)
    
    search_results = client_qdrant.search(
        collection_name=collection_name,
        query_vector=query_embedding,
        limit=3
    )
    
    print(f"\nSearch results for query: '{sample_query}'")
    print(f"Found {len(search_results)} results")
    
    for i, result in enumerate(search_results):
        print(f"\nResult {i+1}:")
        print(f"  Title: {result.payload.get('title', 'N/A')}")
        print(f"  Content snippet: {result.payload.get('content', '')[:100]}...")
        print(f"  Score: {result.score}")
        
except Exception as e:
    print(f"Error accessing collection: {e}")