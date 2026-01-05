import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime
from services.chat_service import ChatService
from models.chat import ChatRequest, ChatResponse


@pytest.fixture
def chat_service():
    with patch('services.chat_service.AsyncOpenAI') as mock_openai, \
         patch('services.chat_service.EmbeddingService') as mock_embedding_service, \
         patch('services.chat_service.DocumentService') as mock_document_service:

        # Mock the OpenAI client and its methods
        mock_openai_instance = AsyncMock()
        mock_openai.return_value = mock_openai_instance

        # Create the chat service instance
        service = ChatService()

        # Set the mocked services
        service.embedding_service = mock_embedding_service
        service.document_service = mock_document_service

        yield service


@pytest.mark.asyncio
async def test_process_query_success(chat_service):
    """Test successful query processing"""
    # Arrange
    question = "What is the capital of France?"
    context = "Geography questions"
    user_id = "user123"
    conversation_id = "test_conv_123"

    # Mock embedding generation
    mock_embedding = [0.1, 0.2, 0.3]
    chat_service.embedding_service.generate_embedding = AsyncMock(return_value=mock_embedding)

    # Mock document search
    mock_docs = [
        MagicMock(),
        MagicMock()
    ]
    mock_docs[0].content = "France is a country in Europe."
    mock_docs[0].source = "source1"
    mock_docs[1].content = "Paris is the capital of France."
    mock_docs[1].source = "source2"

    chat_service.document_service.search_documents = AsyncMock(return_value=mock_docs)

    # Mock OpenAI response
    mock_choice = MagicMock()
    mock_choice.message.content = "Paris is the capital of France."
    mock_response = MagicMock()
    mock_response.choices = [mock_choice]

    chat_service.openai_client.chat.completions.create = AsyncMock(return_value=mock_response)

    # Act
    result = await chat_service.process_query(question, context, user_id, conversation_id)

    # Assert
    assert isinstance(result, ChatResponse)
    assert result.response == "Paris is the capital of France."
    assert result.sources == ["source1", "source2"]
    assert result.conversation_id == conversation_id
    assert isinstance(result.timestamp, datetime)
    chat_service.embedding_service.generate_embedding.assert_called_once_with(question)
    chat_service.document_service.search_documents.assert_called_once_with(mock_embedding, top_k=5)


@pytest.mark.asyncio
async def test_process_query_with_error(chat_service):
    """Test query processing with an error"""
    # Arrange
    question = "What is the capital of France?"

    # Mock embedding generation to raise an exception
    chat_service.embedding_service.generate_embedding = AsyncMock(side_effect=Exception("API Error"))

    # Act & Assert
    with pytest.raises(Exception):
        await chat_service.process_query(question)