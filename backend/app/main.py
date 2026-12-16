import uuid
from fastapi import Depends, FastAPI, HTTPException #type:ignore
from fastapi.middleware.cors import CORSMiddleware #type:ignore
from pydantic import BaseModel #type:ignore
from sqlalchemy import select #type:ignore
from sqlalchemy.ext.asyncio import AsyncSession #type:ignore
from app.schemas.tenant import TenantCreate, TenantResponse, TenantUpdate
import os

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Property, Tenant, User
from app.routers.auth import router as auth_router
from app.routers.payments import router as payments_router   
from app.schemas.property import PropertyCreate, PropertyResponse
from app.schemas.tenant import TenantCreate, TenantResponse

app = FastAPI(title="LeaseFlow API")
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(payments_router)



class RentPaidUpdate(BaseModel):
    rent_paid: bool


# PROPERTIES 
@app.get("/health")
def health():
    return {"status": "ok"}
@app.get("/properties", response_model=list[PropertyResponse])
async def get_properties(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Property).where(Property.owner_id == current_user.id)
    )
    return result.scalars().all()


@app.post("/properties", response_model=PropertyResponse)
async def create_property(
    property: PropertyCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_property = Property(
        id=uuid.uuid4(),
        owner_id=current_user.id,
        **property.model_dump(),
    )
    db.add(new_property)
    await db.flush()
    await db.refresh(new_property)
    return new_property


@app.put("/properties/{property_id}", response_model=PropertyResponse)
async def update_property(
    property_id: str,
    property: PropertyCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Property).where(
            Property.id == uuid.UUID(property_id),
            Property.owner_id == current_user.id,
        )
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Property not found")

    for key, value in property.model_dump().items():
        setattr(existing, key, value)

    await db.flush()
    await db.refresh(existing)
    return existing


@app.delete("/properties/{property_id}", status_code=204)
async def delete_property(
    property_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Property).where(
            Property.id == uuid.UUID(property_id),
            Property.owner_id == current_user.id,
        )
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Property not found")
    await db.delete(existing)
    return None


# TENANTS

@app.get("/tenants", response_model=list[TenantResponse])
async def get_tenants(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(Property.owner_id == current_user.id)
    )
    return result.scalars().all()


@app.post("/tenants", response_model=TenantResponse)
async def create_tenant(
    tenant: TenantCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # verify the property belongs to this user
    prop_result = await db.execute(
        select(Property).where(
            Property.id == tenant.property_id,
            Property.owner_id == current_user.id,
        )
    )
    if not prop_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Property not found")

    new_tenant = Tenant(id=uuid.uuid4(), **tenant.model_dump())
    db.add(new_tenant)
    await db.flush()
    await db.refresh(new_tenant)
    return new_tenant


@app.put("/tenants/{tenant_id}", response_model=TenantResponse)
async def update_tenant(
    tenant_id: str,
    tenant: TenantUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Tenant.id == uuid.UUID(tenant_id),
            Property.owner_id == current_user.id,
        )
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Tenant not found")

    for key, value in tenant.model_dump(exclude_unset=True).items():
        setattr(existing, key, value)

    await db.flush()
    await db.refresh(existing)
    return existing

@app.delete("/tenants/{tenant_id}", status_code=204)
async def delete_tenant(
    tenant_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Tenant.id == uuid.UUID(tenant_id),
            Property.owner_id == current_user.id,
        )
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Tenant not found")
    await db.delete(existing)
    return None


@app.patch("/tenants/{tenant_id}/paid", response_model=TenantResponse)
async def toggle_rent_paid(
    tenant_id: str,
    payload: RentPaidUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Tenant.id == uuid.UUID(tenant_id),
            Property.owner_id == current_user.id,
        )
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Tenant not found")

    existing.rent_paid = payload.rent_paid
    await db.flush()
    await db.refresh(existing)
    return existing


@app.get(
    "/properties/{property_id}/tenants",
    response_model=list[TenantResponse],
)
async def get_tenants_by_property(
    property_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Tenant)
        .join(Property, Tenant.property_id == Property.id)
        .where(
            Tenant.property_id == uuid.UUID(property_id),
            Property.owner_id == current_user.id,
        )
    )
    return result.scalars().all()