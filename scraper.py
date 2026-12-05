import requests
from bs4 import BeautifulSoup
from services.rag import add_knowledge

CLIENT_ID = "your-client-slug"

pages = [
    "https://example.com/",
    "https://example.com/about/",
    "https://example.com/services/",
    "https://example.com/contact/",
]

def scrape_page(url):
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(res.text, "html.parser")
        
        # Remove nav, footer, scripts
        for tag in soup(["script", "style", "nav", "footer", "header"]):
            tag.decompose()
        
        text = soup.get_text(separator="\n", strip=True)
        # Clean up blank lines
        lines = [l for l in text.splitlines() if len(l.strip()) > 40]
        return "\n".join(lines)
    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return ""

def chunk_text(text, chunk_size=500):
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size):
        chunk = " ".join(words[i:i+chunk_size])
        chunks.append(chunk)
    return chunks

if __name__ == "__main__":
    print(f"Scraping {CLIENT_ID}...")
    all_text = ""
    
    for url in pages:
        print(f"  → {url}")
        text = scrape_page(url)
        all_text += f"\n\n{text}"
    
    chunks = chunk_text(all_text)
    print(f"\nEmbedding {len(chunks)} chunks into Supabase...")
    
    for i, chunk in enumerate(chunks):
        add_knowledge(CLIENT_ID, chunk)
        print(f"  ✓ Chunk {i+1}/{len(chunks)}")
    
    print(f"\nDone! {CLIENT_ID} knowledge base is ready.")