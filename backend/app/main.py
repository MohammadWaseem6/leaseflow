import uuid

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Property, Tenant
from app.schemas.property import PropertyCreate, PropertyResponse
from app.schemas.tenant import TenantCreate, TenantResponse

app = FastAPI(title="LeaseFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RentPaidUpdate(BaseModel):
    rent_paid: bool


# PROPERTIES

@app.get("/properties", response_model=list[PropertyResponse])
async def get_properties(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Property))
    return result.scalars().all()


@app.post("/properties", response_model=PropertyResponse)
async def create_property(
    property: PropertyCreate, db: AsyncSession = Depends(get_db)
):
    new_property = Property(
        id=uuid.uuid4(),
        owner_id="u1",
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
):
    result = await db.execute(
        select(Property).where(Property.id == uuid.UUID(property_id))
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
    property_id: str, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Property).where(Property.id == uuid.UUID(property_id))
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Property not found")

    await db.delete(existing)
    return None


# TENANTS

@app.get("/tenants", response_model=list[TenantResponse])
async def get_tenants(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Tenant))
    return result.scalars().all()


@app.post("/tenants", response_model=TenantResponse)
async def create_tenant(
    tenant: TenantCreate, db: AsyncSession = Depends(get_db)
):
    new_tenant = Tenant(id=uuid.uuid4(), **tenant.model_dump())
    db.add(new_tenant)
    await db.flush()
    await db.refresh(new_tenant)
    return new_tenant


@app.put("/tenants/{tenant_id}", response_model=TenantResponse)
async def update_tenant(
    tenant_id: str,
    tenant: TenantCreate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Tenant).where(Tenant.id == uuid.UUID(tenant_id))
    )
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Tenant not found")

    for key, value in tenant.model_dump().items():
        setattr(existing, key, value)

    await db.flush()
    await db.refresh(existing)
    return existing


@app.delete("/tenants/{tenant_id}", status_code=204)
async def delete_tenant(
    tenant_id: str, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Tenant).where(Tenant.id == uuid.UUID(tenant_id))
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
):
    result = await db.execute(
        select(Tenant).where(Tenant.id == uuid.UUID(tenant_id))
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
    property_id: str, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Tenant).where(Tenant.property_id == uuid.UUID(property_id))
    )
    return result.scalars().all()