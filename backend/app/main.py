import uuid
from fastapi import HTTPException
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware 
from app.schemas.property import PropertyCreate, PropertyResponse
from app.schemas.tenant  import TenantCreate,TenantResponse

app = FastAPI(title="LeaseFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

properties_db = [
    {
        "id": "1",
        "owner_id": "u1",
        "name": "Sunset Apartments",
        "address": "123 Main St",
        "type": "apartment",
        "rent": 1200.0,
        "image_url": None,
        "notes": None,
    },
]
tenant_db=[]

# When the browser sends GET to /properties, FastAPI runs this function, which returns the list, and FastAPI converts it to JSON.
@app.get("/properties", response_model=list[PropertyResponse])
def get_properties():
    return properties_db


@app.post("/properties", response_model=PropertyResponse)
def create_property(property: PropertyCreate):
    new_property = {
        "id": str(uuid.uuid4()),
        "owner_id": "u1",
        **property.model_dump(),
    }
    properties_db.append(new_property)
    return new_property

@app.delete("/properties/{property_id}", status_code=204)
def delete_property(property_id: str):
    global properties_db
    properties_db = [p for p in properties_db if p["id"] != property_id]
    return None


@app.put("/properties/{property_id}", response_model=PropertyResponse)
def update_property(property_id: str, property: PropertyCreate):
    global properties_db
    for i, p in enumerate(properties_db): 
        # enumerate gives you both the index and the value:
        if p["id"] == property_id:
            updated = {
                **property.model_dump(),
                "id": property_id,
                "owner_id": p["owner_id"],
            }
            properties_db[i] = updated
            return updated
    raise HTTPException(status_code=404, detail="Property not found")

# TENANT ENDPOINTS
# TENANT ENDPOINTS
@app.get('/tenants', response_model=list[TenantResponse])
def get_tenants():
    return tenant_db


@app.post('/tenants', response_model=TenantResponse)
def create_tenant(tenant: TenantCreate):
    new_tenant = {
        'id': str(uuid.uuid4()),
        **tenant.model_dump(),
    }
    tenant_db.append(new_tenant)
    return new_tenant


@app.get('/properties/{property_id}/tenants', response_model=list[TenantResponse])
def get_tenants_by_property(property_id: str):
    return [t for t in tenant_db if t["property_id"] == property_id]