from fastapi import APIRouter
from models import LeadCapture
from supabase import create_client
from config import SUPABASE_URL, SUPABASE_KEY

router = APIRouter()
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.post("/leads")
def capture_lead(payload: LeadCapture):
    # Save lead to Supabase
    supabase.table("leads").insert({
        "client_id": payload.client_id,
        "name": payload.name,
        "phone": payload.phone,
        "email": payload.email,
        "service_needed": payload.service_needed,
        "conversation_id": payload.conversation_id
    }).execute()

    return {
        "status": "success",
        "message": "Lead captured successfully"
    }