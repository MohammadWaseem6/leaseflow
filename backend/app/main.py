import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware 
from app.schemas.property import PropertyCreate, PropertyResponse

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