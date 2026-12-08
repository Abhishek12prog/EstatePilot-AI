from datetime import date
from typing import Optional, List, Literal

from pydantic import BaseModel, Field


PropertyType = Literal[
    "apartment",
    "villa",
    "plot",
    "independent_house",
    "commercial"
]

ListingType = Literal[
    "buy",
    "rent"
]

ParkingType = Literal[
    "included",
    "not_included",
    "unknown",
    "not_applicable"
]

AvailabilityType = Literal[
    "available",
    "unavailable",
    "unknown"
]

PropertyStatus = Literal[
    "draft",
    "published",
    "paused",
    "closed"
]


class PropertyCreate(BaseModel):

    title: str = Field(
        min_length=3,
        max_length=200
    )

    description: Optional[str] = Field(
        default=None,
        max_length=5000
    )

    property_type: PropertyType

    listing_type: ListingType

    price: float = Field(gt=0, lt=1e13)

    city: str = Field(min_length=2)

    locality: str = Field(min_length=2)

    address: Optional[str] = None

    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    area: Optional[float] = Field(
        default=None,
        gt=0
    )

    area_unit: Literal[
        "sqft",
        "sqyd",
        "acre"
    ] = "sqft"

    bedrooms: Optional[int] = Field(
        default=None,
        ge=0
    )

    bathrooms: Optional[int] = Field(
        default=None,
        ge=0
    )

    furnishing: Optional[str] = None

    parking: ParkingType = "unknown"

    amenities: List[str] = Field(
        default_factory=list
    )

    maintenance: Optional[float] = Field(
        default=None,
        ge=0
    )

    security_deposit: Optional[float] = Field(
        default=None,
        ge=0
    )

    negotiable: bool = False

    availability: AvailabilityType = "unknown"

    available_from: Optional[date] = None

    status: PropertyStatus = "draft"


class PropertyUpdate(BaseModel):

    title: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=200
    )

    description: Optional[str] = Field(
        default=None,
        max_length=5000
    )

    property_type: Optional[PropertyType] = None

    listing_type: Optional[ListingType] = None

    price: Optional[float] = Field(
        default=None,
        gt=0,
        lt=1e13
    )

    city: Optional[str] = None

    locality: Optional[str] = None

    address: Optional[str] = None

    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    area: Optional[float] = Field(
        default=None,
        gt=0
    )

    area_unit: Optional[
        Literal["sqft", "sqyd", "acre"]
    ] = None

    bedrooms: Optional[int] = Field(
        default=None,
        ge=0
    )

    bathrooms: Optional[int] = Field(
        default=None,
        ge=0
    )

    furnishing: Optional[str] = None

    parking: Optional[ParkingType] = None

    amenities: Optional[List[str]] = None

    maintenance: Optional[float] = Field(
        default=None,
        ge=0
    )

    security_deposit: Optional[float] = Field(
        default=None,
        ge=0
    )

    negotiable: Optional[bool] = None

    availability: Optional[AvailabilityType] = None

    available_from: Optional[date] = None

    status: Optional[PropertyStatus] = None