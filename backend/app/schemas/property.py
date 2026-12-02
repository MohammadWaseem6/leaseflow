from pydantic import BaseModel
from typing import Literal, Optional
from uuid import UUID


class PropertyBase(BaseModel):
    name: str
    address: str
    type: Literal["apartment", "house", "shop"]
    rent: float
    image_url: Optional[str] = None
    notes: Optional[str] = None


class PropertyCreate(PropertyBase):
    pass


class PropertyResponse(PropertyBase):
    id: UUID        # ← was str
    owner_id: str