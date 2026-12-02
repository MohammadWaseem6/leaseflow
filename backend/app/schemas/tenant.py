from pydantic import BaseModel
from uuid import UUID


class TenantBase(BaseModel):
    property_id: UUID    # ← was str
    name: str
    phone: str
    lease_start: str
    lease_end: str
    rent_paid: bool = False


class TenantCreate(TenantBase):
    pass


class TenantResponse(TenantBase):
    id: UUID             