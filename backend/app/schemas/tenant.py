from pydantic import BaseModel
from uuid import UUID
from typing import Optional


class TenantBase(BaseModel):
    property_id: UUID    # ← was str
    name: str
    phone: str
    lease_start: str
    lease_end: str
    rent_paid: bool = False

class TenantUpdate(BaseModel):
    property_id: Optional[UUID] = None
    name: Optional[str] = None
    phone: Optional[str] = None
    lease_start: Optional[str] = None
    lease_end: Optional[str] = None
    rent_paid: Optional[bool] = None
class TenantCreate(TenantBase):
    pass


class TenantResponse(TenantBase):
    id: UUID             