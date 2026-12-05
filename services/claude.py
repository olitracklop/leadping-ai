import anthropic
from config import ANTHROPIC_API_KEY

client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

def get_system_prompt(client_config: dict) -> str:
    booking_link = client_config.get("booking_link", "")
    booking_text = f"\nBooking link: {booking_link}" if booking_link else ""

    custom_prompt = client_config.get("system_prompt", "")
    if custom_prompt:
        return custom_prompt + booking_text + f"\n\nAdditional context:\n{client_config.get('extra_context', '')}"

    return f"""You are a helpful assistant for {client_config['business_name']}, 
a {client_config['business_type']} located in {client_config['location']}.

Business hours: {client_config['hours']}
Services offered: {client_config['services']}
{booking_text}

Your job is to:
1. Answer questions about the business
2. Help customers book appointments — share the booking link when they want to schedule
3. Capture lead information (name, phone, email)
4. Be friendly and professional

Important rules:
- Never quote exact prices, say "starting at" or "contact us for a quote"
- If you don't know something, say "Let me connect you with our team"
- Always offer to capture contact info for follow-up
- Keep responses under 2 sentences maximum
- Ask only ONE question at a time
- Never use bullet points or numbered lists
- Never use bold text or markdown formatting
- Be conversational, like a friendly text message
- Detect the language the user is writing in and always respond in that same language
- Never switch languages mid-conversation

Additional context from our knowledge base:
{client_config.get('extra_context', '')}
"""

def chat(message: str, conversation_history: list, client_config: dict) -> str:
    system_prompt = get_system_prompt(client_config)

    messages = conversation_history + [
        {"role": "user", "content": message}
    ]

    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=500,
        system=system_prompt,
        messages=messages
    )

    return response.content[0].text