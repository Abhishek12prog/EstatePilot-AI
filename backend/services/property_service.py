from fastapi import HTTPException

from config.database import get_supabase


def create_property(data, user):

    supabase = get_supabase(
        user["access_token"]
    )

    property_data = data.model_dump(
        mode="json"
    )

    property_data["owner_id"] = user["id"]

    response = (
        supabase
        .table("properties")
        .insert(property_data)
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=400,
            detail="Property creation failed"
        )

    return response.data[0]


def get_published_properties(
    user,
    city=None,
    locality=None,
    property_type=None,
    listing_type=None,
    min_price=None,
    max_price=None,
    bedrooms=None,
    parking=None,
    limit=50,
    offset=0
):

    supabase = get_supabase(
        user["access_token"]
    )

    query = (
        supabase
        .table("properties")
        .select("*")
        .eq("status", "published")
    )

    if city:
        query = query.ilike(
            "city",
            f"%{city}%"
        )

    if locality:
        query = query.ilike(
            "locality",
            f"%{locality}%"
        )

    if property_type:
        query = query.eq(
            "property_type",
            property_type
        )

    if listing_type:
        query = query.eq(
            "listing_type",
            listing_type
        )

    if min_price is not None:
        query = query.gte(
            "price",
            min_price
        )

    if max_price is not None:
        query = query.lte(
            "price",
            max_price
        )

    if bedrooms is not None:
        query = query.eq(
            "bedrooms",
            bedrooms
        )

    if parking:
        query = query.eq(
            "parking",
            parking
        )

    response = (
        query
        .order("created_at", desc=True)
        .range(offset, offset + limit - 1)
        .execute()
    )

    return {
        "count": len(response.data),
        "properties": response.data
    }


def get_owner_properties(user):

    supabase = get_supabase(
        user["access_token"]
    )

    response = (
        supabase
        .table("properties")
        .select("*")
        .eq("owner_id", user["id"])
        .order("created_at", desc=True)
        .execute()
    )

    return {
        "count": len(response.data),
        "properties": response.data
    }


def get_property_by_id(property_id, user):

    supabase = get_supabase(
        user["access_token"]
    )

    response = (
        supabase
        .table("properties")
        .select("*")
        .eq("id", property_id)
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    return response.data[0]


def update_property(property_id, data, user):

    supabase = get_supabase(
        user["access_token"]
    )

    property_data = data.model_dump(
        mode="json",
        exclude_unset=True
    )

    required_fields = {
        "title",
        "property_type",
        "listing_type",
        "price",
        "city",
        "locality",
        "negotiable",
        "availability",
        "status"
    }

    for field in required_fields:

        if (
            field in property_data
            and property_data[field] is None
        ):
            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null"
            )

    if not property_data:
        raise HTTPException(
            status_code=400,
            detail="No changes provided"
        )

    response = (
        supabase
        .table("properties")
        .update(property_data)
        .eq("id", property_id)
        .eq("owner_id", user["id"])
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Property not found or access denied"
        )

    return response.data[0]


def close_property(property_id, user):

    supabase = get_supabase(
        user["access_token"]
    )

    response = (
        supabase
        .table("properties")
        .update({"status": "closed"})
        .eq("id", property_id)
        .eq("owner_id", user["id"])
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Property not found or access denied"
        )

    return {
        "message": "Property closed successfully",
        "property_id": property_id
    }