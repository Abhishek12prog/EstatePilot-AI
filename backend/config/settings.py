import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / ".env", override=False)


class Settings:

    APP_NAME = os.getenv("APP_NAME", "EstatePilot AI")

    APP_VERSION = os.getenv("APP_VERSION", "1.0.0")

    SUPABASE_URL = os.getenv("SUPABASE_URL", "")

    SUPABASE_PUBLISHABLE_KEY = os.getenv(
        "SUPABASE_PUBLISHABLE_KEY", ""
    )

    FRONTEND_URL = os.getenv(
        "FRONTEND_URL", "http://localhost:5173"
    )

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

    GEMINI_MODEL = os.getenv(
        "GEMINI_MODEL", "gemini-3.5-flash-lite"
    )

    TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "")

    SERPER_API_KEY = os.getenv("SERPER_API_KEY", "")

    GOOGLE_MAPS_API_KEY = os.getenv(
        "GOOGLE_MAPS_API_KEY", ""
    )


settings = Settings()