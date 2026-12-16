import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Payment, Property, Tenant, User
from app.schemas.payment import PaymentCreate, PaymentResponse

router = APIRouter(tags=["payments"])


def current_month() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m")


async def verify_tenant_owner(
    tenant_id: str, db: AsyncSession, current_user: User
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Tenant.id == uuid.UUID(tenant_id),
            Property.owner_id == current_user.id,
        )
    )
    return result.scalar_one_or_none()


async def recalc_rent_paid(
    db: AsyncSession, tenant: Tenant, month: str
) -> None:
    """Set tenant.rent_paid based on total payments for the current month."""
    if month != current_month():
        return

    rent_res = await db.execute(
        select(Property.rent).where(Property.id == tenant.property_id)
    )
    rent_val = float(rent_res.scalar_one() or 0)

    paid_res = await db.execute(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(
            Payment.tenant_id == tenant.id,
            Payment.month == month,
        )
    )
    paid_val = float(paid_res.scalar_one())

    tenant.rent_paid = paid_val >= rent_val
    await db.flush()

@router.get("/payments", response_model=list[PaymentResponse])
async def get_all_payments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Payment)
        .join(Tenant, Payment.tenant_id == Tenant.id)
        .join(Property, Tenant.property_id == Property.id)
        .where(Property.owner_id == current_user.id)
    )
    return result.scalars().all()
@router.get(
    "/tenants/{tenant_id}/payments", response_model=list[PaymentResponse]
)
async def get_tenant_payments(
    tenant_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = await verify_tenant_owner(tenant_id, db, current_user)
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    result = await db.execute(
        select(Payment).where(Payment.tenant_id == uuid.UUID(tenant_id))
    )
    return result.scalars().all()


@router.post(
    "/payments",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_payment(
    payload: PaymentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = await verify_tenant_owner(
        str(payload.tenant_id), db, current_user
    )
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    new_payment = Payment(
        id=uuid.uuid4(),
        tenant_id=payload.tenant_id,
        amount=payload.amount,
        month=payload.month,
        paid_at=datetime.now(timezone.utc).isoformat(),
        method=payload.method,
    )
    db.add(new_payment)
    await db.flush()
    await db.refresh(new_payment)

    await recalc_rent_paid(db, tenant, payload.month)
    return new_payment


@router.delete("/payments/{payment_id}", status_code=204)
async def delete_payment(
    payment_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Payment)
        .join(Tenant, Payment.tenant_id == Tenant.id)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Payment.id == uuid.UUID(payment_id),
            Property.owner_id == current_user.id,
        )
    )
    payment = result.scalar_one_or_none()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    tenant_id = payment.tenant_id
    month = payment.month

    await db.delete(payment)
    await db.flush()

    tenant_res = await db.execute(
        select(Tenant).where(Tenant.id == tenant_id)
    )
    tenant = tenant_res.scalar_one_or_none()
    if tenant:
        await recalc_rent_paid(db, tenant, month)

    return None