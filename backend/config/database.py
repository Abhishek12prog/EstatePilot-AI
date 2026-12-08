from supabase import create_client
from config.settings import settings


def get_supabase(access_token=None):

    if not settings.SUPABASE_URL:
        raise RuntimeError(
            "SUPABASE_URL is missing"
        )

    if not settings.SUPABASE_PUBLISHABLE_KEY:
        raise RuntimeError(
            "SUPABASE_PUBLISHABLE_KEY is missing"
        )

    client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_PUBLISHABLE_KEY
    )

    if access_token:
        client.postgrest.auth(access_token)

    return client