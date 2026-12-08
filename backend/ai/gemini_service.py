import os
import json
from google import genai
from config.settings import settings

MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite"
)

def generate_text(prompt):
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("Gemini API key is missing")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError("Gemini returned no text")

    return response.text.strip()

def generate_json(prompt):
    text = generate_text(
        prompt + "\nReturn only valid JSON."
    )

    text = text.strip()

    if text.startswith("```"):
        lines = text.splitlines()
        text = "\n".join(lines[1:-1])

    return json.loads(text)
