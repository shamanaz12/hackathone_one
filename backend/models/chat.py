from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class ChatRequest(BaseModel):
    question: str
    context: Optional[str] = None
    user_id: Optional[str] = None
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    sources: List[str] = []
    conversation_id: str
    timestamp: datetime


class Message(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: datetime


class Conversation(BaseModel):
    id: str
    user_id: str
    messages: List[Message] = []
    created_at: datetime
    updated_at: datetime