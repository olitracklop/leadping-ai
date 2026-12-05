from fastapi import APIRouter, HTTPException
from models import ChatMessage
from services.claude import chat
from services.rag import search_knowledge
from services.supabase import get_client_config

router = APIRouter()

conversations = {}

from slowapi import Limiter
from slowapi.util import get_remote_address
from fastapi import Request

limiter = Limiter(key_func=get_remote_address)

@router.post("/chat")
@limiter.limit("20/minute")
def chat_endpoint(request: Request, payload: ChatMessage):

    # 1. Load client config from Supabase
    client = get_client_config(payload.client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    # 2. RAG search filtered to this client
    results = search_knowledge(payload.client_id, payload.message)
    context = "\n".join([r["content"] for r in results]) if results else ""

    # 3. Build config for Claude
    client_config = {
        "business_name": client["business_name"],
        "business_type": client["industry"],
        "location": client.get("location", ""),
        "hours": client.get("hours", ""),
        "services": client.get("services", ""),
        "system_prompt": client.get("system_prompt", ""),
        "booking_link": client.get("booking_link", ""),
        "extra_context": context
    }

    # 4. Conversation history
    conv_id = payload.conversation_id or payload.client_id
    if conv_id not in conversations:
        conversations[conv_id] = []

    history = conversations[conv_id]
    response = chat(payload.message, history, client_config)

    # 5. Inject booking link if customer shows booking intent
    booking_link = client_config.get("booking_link", "")
    booking_keywords = ["book", "schedule", "appointment", "reserve", "availability", "when can", "link"]
    if booking_link and any(word in payload.message.lower() for word in booking_keywords):
        if booking_link not in response:
            response += f"\n\nYou can book directly here: {booking_link}"

    # 6. Strip markdown formatting
    import re
    response = response.replace("**", "")
    response = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', response)

    conversations[conv_id].append({"role": "user", "content": payload.message})
    conversations[conv_id].append({"role": "assistant", "content": response})

    return {
        "response": response,
        "conversation_id": conv_id
    }

@router.get("/status")
async def get_status(client_id: str):
    from services.supabase import get_client_config
    config = get_client_config(client_id)
    if not config:
        return {"active": False}
    return {"active": config.get("active", True)}