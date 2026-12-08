import httpx

from fastapi import Depends, HTTPException
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from config.settings import settings
from config.database import get_supabase


security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required"
        )

    token = credentials.credentials

    if not settings.SUPABASE_URL or not settings.SUPABASE_PUBLISHABLE_KEY:
        raise HTTPException(
            status_code=503,
            detail="Supabase credentials are missing"
        )

    try:

        response = httpx.get(
            f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": settings.SUPABASE_PUBLISHABLE_KEY,
                "Authorization": f"Bearer {token}"
            },
            timeout=15.0
        )

    except httpx.RequestError:

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Supabase Auth"
        )

    if response.status_code != 200:

        print(
            "Supabase Auth status:",
            response.status_code
        )

        if response.status_code in (401, 403):
            raise HTTPException(
                status_code=401,
                detail="Supabase rejected the token or API credentials"
            )

        raise HTTPException(
            status_code=502,
            detail="Supabase authentication service error"
        )

    user = response.json()

    if not user.get("id"):
        raise HTTPException(
            status_code=401,
            detail="Invalid user response"
        )

    return {
        "id": user["id"],
        "email": user.get("email"),
        "access_token": token
    }


def get_current_profile(
    user=Depends(get_current_user)
):

    supabase = get_supabase(
        user["access_token"]
    )

    response = (
        supabase
        .table("profiles")
        .select("*")
        .eq("id", user["id"])
        .execute()
    )

    if not response.data:

        raise HTTPException(
            status_code=404,
            detail="User profile not found"
        )

    return {
        **user,
        "profile": response.data[0]
    }


def require_owner(user=Depends(get_current_profile)):
    return user


def require_buyer(user=Depends(get_current_profile)):
    return user


def require_admin(
    user=Depends(get_current_user)
):

    supabase = get_supabase(
        user["access_token"]
    )

    response = (
        supabase
        .table("admin_users")
        .select("user_id")
        .eq("user_id", user["id"])
        .execute()
    )

    if not response.data:

        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return user