import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from models.document import Document
from services.document_service import DocumentService


@pytest.fixture
def document_service():
    with patch('services.document_service.AsyncQdrantClient') as mock_qdrant_client:
        # Create a mock client instance
        mock_client_instance = AsyncMock()
        mock_qdrant_client.return_value = mock_client_instance
        
        # Create the document service instance
        service = DocumentService()
        
        # Set the mocked client
        service.qdrant_client = mock_client_instance
        
        yield service


@pytest.mark.asyncio
async def test_add_document_success(document_service):
    """Test successful document addition"""
    # Arrange
    doc = Document(
        id="doc1",
        title="Test Document",
        content="This is a test document",
        source="test_source",
        embedding=[0.1, 0.2, 0.3]
    )
    
    # Act
    result = await document_service.add_document(doc)
    
    # Assert
    assert result is True
    document_service.qdrant_client.upsert.assert_called_once()


@pytest.mark.asyncio
async def test_search_documents_success(document_service):
    """Test successful document search"""
    # Arrange
    query_embedding = [0.1, 0.2, 0.3]
    top_k = 5
    
    # Mock search result
    mock_result = MagicMock()
    mock_result.id = "doc1"
    mock_result.payload = {
        "title": "Test Document",
        "content": "This is a test document",
        "source": "test_source",
        "metadata": {}
    }
    mock_result.vector = [0.1, 0.2, 0.3]
    
    document_service.qdrant_client.search = AsyncMock(return_value=[mock_result])
    
    # Act
    results = await document_service.search_documents(query_embedding, top_k)
    
    # Assert
    assert len(results) == 1
    assert results[0].id == "doc1"
    assert results[0].title == "Test Document"
    document_service.qdrant_client.search.assert_called_once_with(
        collection_name=document_service.collection_name,
        query_vector=query_embedding,
        limit=top_k
    )


@pytest.mark.asyncio
async def test_delete_document_success(document_service):
    """Test successful document deletion"""
    # Arrange
    doc_id = "doc1"
    
    # Act
    result = await document_service.delete_document(doc_id)
    
    # Assert
    assert result is True
    document_service.qdrant_client.delete.assert_called_once()