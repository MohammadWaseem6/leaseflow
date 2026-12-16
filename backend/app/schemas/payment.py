from pydantic import BaseModel
from typing import Literal, Optional
from uuid import UUID


class PaymentBase(BaseModel):
    amount: float
    month: str  # 'YYYY-MM'
    method: Literal["cash", "bank", "card"] = "cash"


class PaymentCreate(PaymentBase):
    tenant_id: UUID


class PaymentResponse(PaymentBase):
    id: UUID
    tenant_id: UUID
    paid_at: str