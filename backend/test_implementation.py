import os
from qdrant_client import QdrantClient
from qdrant_client.http import models
import google.genai as genai
import asyncio


# Configuration
QDRANT_URL = os.getenv("QDRANT_URL", "https://7b3075b4-71e7-43f5-a072-078b77cafc39.europe-west3-0.gcp.cloud.qdrant.io:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.TQWfZKxnC1eksixwiJYq_6GU7YY3iL0kdtDC3Kuq7qE")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyByG0v4sP39r_lA_L7t4576_DCLk5YQXJg")

collection_name = "text_book"

# Initialize clients
client_qdrant = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
client_genai = genai.Client(api_key=GEMINI_API_KEY)


def test_qdrant_connection():
    """
    Test the connection to Qdrant and check if the collection exists
    """
    try:
        # Check if collection exists
        collection_info = client_qdrant.get_collection(collection_name)
        print(f"Successfully connected to Qdrant")
        print(f"Collection '{collection_name}' exists")
        print(f"Collection vectors count: {collection_info.points_count}")
        return True
    except Exception as e:
        print(f"Error connecting to Qdrant: {e}")
        return False


def test_embedding_generation():
    """
    Test embedding generation using Google's Gemini
    """
    try:
        test_text = "This is a test sentence for embedding."
        response = client_genai.models.embed_content(
            model="embedding-001",
            content=test_text,
            task_type="RETRIEVAL_DOCUMENT"
        )
        embedding = response['embedding']
        print(f"Embedding generated successfully")
        print(f"Embedding dimension: {len(embedding)}")
        return True
    except Exception as e:
        print(f"Error generating embedding: {e}")
        return False


def test_document_search():
    """
    Test searching for documents in Qdrant
    """
    try:
        # Generate embedding for a test query
        query_text = "What is Physical AI?"
        response = client_genai.models.embed_content(
            model="embedding-001",
            content=query_text,
            task_type="RETRIEVAL_QUERY"
        )
        query_embedding = response['embedding']

        # Search in Qdrant
        search_results = client_qdrant.search(
            collection_name=collection_name,
            query_vector=query_embedding,
            limit=3
        )

        print(f"Search completed successfully")
        print(f"Found {len(search_results)} results")

        if search_results:
            print("Sample result payload:")
            sample_result = search_results[0]
            print(f"  ID: {sample_result.id}")
            print(f"  Title: {sample_result.payload.get('title', 'N/A')}")
            print(f"  Content snippet: {sample_result.payload.get('content', '')[:100]}...")

        return True
    except Exception as e:
        print(f"Error during search: {e}")
        return False


def run_tests():
    """
    Run all tests to verify the implementation
    """
    print("Running tests for RAG Chatbot implementation...")
    print("="*50)
    
    # Test 1: Qdrant connection
    print("\n1. Testing Qdrant connection...")
    qdrant_ok = test_qdrant_connection()
    
    # Test 2: Embedding generation
    print("\n2. Testing embedding generation...")
    embedding_ok = test_embedding_generation()
    
    # Test 3: Document search
    print("\n3. Testing document search...")
    search_ok = test_document_search()
    
    print("\n" + "="*50)
    print("Test Summary:")
    print(f"  Qdrant Connection: {'PASS' if qdrant_ok else 'FAIL'}")
    print(f"  Embedding Generation: {'PASS' if embedding_ok else 'FAIL'}")
    print(f"  Document Search: {'PASS' if search_ok else 'FAIL'}")

    all_passed = qdrant_ok and embedding_ok and search_ok
    print(f"\nOverall Result: {'ALL TESTS PASSED' if all_passed else 'SOME TESTS FAILED'}")

    return all_passed


if __name__ == "__main__":
    run_tests()