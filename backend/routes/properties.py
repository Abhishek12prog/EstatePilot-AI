from typing import Optional
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    Query,
    HTTPException
)

from models.property import (
    PropertyCreate,
    PropertyUpdate,
    PropertyType,
    ListingType,
    ParkingType
)

from utils.security import (
    get_current_user,
    require_owner
)

from services.property_service import (
    create_property,
    get_published_properties,
    get_owner_properties,
    get_property_by_id,
    update_property,
    close_property
)


router = APIRouter(
    prefix="/properties",
    tags=["Properties"]
)


@router.post("", status_code=201)
def add_property(
    data: PropertyCreate,
    user=Depends(require_owner)
):

    return create_property(data, user)


@router.get("")
def list_properties(

    city: Optional[str] = None,

    locality: Optional[str] = None,

    property_type: Optional[PropertyType] = None,

    listing_type: Optional[ListingType] = None,

    min_price: Optional[float] = Query(
        default=None,
        ge=0
    ),

    max_price: Optional[float] = Query(
        default=None,
        gt=0
    ),

    bedrooms: Optional[int] = Query(
        default=None,
        ge=0
    ),

    parking: Optional[ParkingType] = None,

    limit: int = Query(
        default=50,
        ge=1,
        le=100
    ),

    offset: int = Query(
        default=0,
        ge=0
    ),

    user=Depends(get_current_user)
):

    if (
        min_price is not None
        and max_price is not None
        and min_price > max_price
    ):
        raise HTTPException(
            status_code=422,
            detail="Invalid price range"
        )

    return get_published_properties(
        user=user,
        city=city,
        locality=locality,
        property_type=property_type,
        listing_type=listing_type,
        min_price=min_price,
        max_price=max_price,
        bedrooms=bedrooms,
        parking=parking,
        limit=limit,
        offset=offset
    )


@router.get("/my")
def my_properties(
    user=Depends(require_owner)
):

    return get_owner_properties(user)


@router.get("/{property_id}")
def property_details(
    property_id: UUID,
    user=Depends(get_current_user)
):

    return get_property_by_id(
        str(property_id),
        user
    )


@router.patch("/{property_id}")
def edit_property(
    property_id: UUID,
    data: PropertyUpdate,
    user=Depends(require_owner)
):

    return update_property(
        str(property_id),
        data,
        user
    )


@router.delete("/{property_id}")
def remove_property(
    property_id: UUID,
    user=Depends(require_owner)
):

    return close_property(
        str(property_id),
        user
    )