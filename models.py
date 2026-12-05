from pydantic import BaseModel
from typing import Optional

class ChatMessage(BaseModel):
    client_id: str
    message: str
    conversation_id: Optional[str] = None

class LeadCapture(BaseModel):
    client_id: str
    name: str
    phone: str
    email: str
    service_needed: Optional[str] = None
    conversation_id: Optional[str] = None