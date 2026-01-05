from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class Document(BaseModel):
    id: str
    title: str
    content: str
    source: str  # URL, file path, or other source identifier
    metadata: dict = {}
    embedding: Optional[List[float]] = None
    created_at: datetime
    updated_at: datetime


class DocumentChunk(BaseModel):
    id: str
    document_id: str
    content: str
    chunk_index: int
    embedding: Optional[List[float]] = None
    created_at: datetime


class DocumentQuery(BaseModel):
    query_text: str
    filters: dict = {}
    top_k: int = 5