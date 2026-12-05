# services/supabase.py
from supabase import create_client
from config import SUPABASE_URL, SUPABASE_KEY

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_client_config(client_slug: str) -> dict | None:
    result = supabase.table("clients") \
        .select("*") \
        .eq("slug", client_slug) \
        .maybe_single() \
        .execute()
    return result.data