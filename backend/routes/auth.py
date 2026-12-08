from fastapi import APIRouter, Depends

from utils.security import (
    get_current_profile,
    require_admin
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.get("/me")
def get_my_profile(
    user=Depends(get_current_profile)
):

    return {
        "id": user["id"],
        "email": user["email"],
        "profile": user["profile"]
    }


@router.get("/admin-check")
def check_admin(
    user=Depends(require_admin)
):

    return {
        "authorized": True,
        "user_id": user["id"]
    }