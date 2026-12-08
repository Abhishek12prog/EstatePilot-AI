from fastapi import APIRouter, Depends, HTTPException
from uuid import UUID
from config.database import get_supabase
from utils.security import get_current_profile
from models.enquiry import EnquiryCreate

router = APIRouter(prefix="/enquiries", tags=["Enquiries"])

@router.post("", status_code=201)
def create_enquiry(payload: EnquiryCreate, user=Depends(get_current_profile)):
    db = get_supabase(user["access_token"])

    result = (
        db.table("properties")
        .select("id,owner_id,status")
        .eq("id", str(payload.property_id))
        .eq("status", "published")
        .execute()
    )

    if not result.data:
        raise HTTPException(404, "Property not found")

    property_data = result.data[0]

    if property_data["owner_id"] == user["id"]:
        raise HTTPException(400, "Cannot enquire about your own property")

    message = payload.message.strip()

    if len(message) < 5:
        raise HTTPException(422, "Please enter a valid enquiry")

    response = db.table("enquiries").insert({
        "property_id": str(payload.property_id),
        "buyer_id": user["id"],
        "owner_id": property_data["owner_id"],
        "message": message
    }).execute()

    return {"enquiry": response.data[0]}

@router.get("/buyer")
def buyer_enquiries(user=Depends(get_current_profile)):
    db = get_supabase(user["access_token"])
    response = (
        db.table("enquiries")
        .select("*")
        .eq("buyer_id", user["id"])
        .order("created_at", desc=True)
        .execute()
    )
    return {"count": len(response.data), "enquiries": response.data}

@router.get("/owner")
def owner_enquiries(user=Depends(get_current_profile)):
    db = get_supabase(user["access_token"])
    response = (
        db.table("enquiries")
        .select("*")
        .eq("owner_id", user["id"])
        .order("created_at", desc=True)
        .execute()
    )
    return {"count": len(response.data), "enquiries": response.data}

@router.get("/{enquiry_id}")
def get_enquiry(enquiry_id: UUID, user=Depends(get_current_profile)):
    db = get_supabase(user["access_token"])
    response = (
        db.table("enquiries")
        .select("*")
        .eq("id", str(enquiry_id))
        .execute()
    )

    if not response.data:
        raise HTTPException(404, "Enquiry not found")

    item = response.data[0]

    if user["id"] not in [item["buyer_id"], item["owner_id"]]:
        raise HTTPException(403, "Access denied")

    return item
