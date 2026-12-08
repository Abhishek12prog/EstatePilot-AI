from pydantic import BaseModel, Field
from uuid import UUID

class EnquiryCreate(BaseModel):
    property_id: UUID
    message: str = Field(min_length=5, max_length=3000)
