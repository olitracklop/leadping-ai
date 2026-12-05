from openai import OpenAI
from supabase import create_client
from config import OPENAI_API_KEY, SUPABASE_URL, SUPABASE_KEY

openai_client = OpenAI(api_key=OPENAI_API_KEY)
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

def embed_text(text: str) -> list:
    response = openai_client.embeddings.create(
        model="text-embedding-3-small",
        input=text
    )
    return response.data[0].embedding

def add_knowledge(client_id: str, content: str, metadata: dict = {}):
    embedding = embed_text(content)
    supabase.table("knowledge_base").insert({
        "client_id": client_id,
        "content": content,
        "embedding": embedding,
        "metadata": metadata
    }).execute()
    print(f"Added: {content[:50]}...")

def search_knowledge(client_id: str, query: str, limit: int = 3) -> list:
    query_embedding = embed_text(query)
    
    result = supabase.rpc("match_knowledge", {
        "query_embedding": query_embedding,
        "match_client_id": client_id,
        "match_count": limit
    }).execute()
    
    return result.data