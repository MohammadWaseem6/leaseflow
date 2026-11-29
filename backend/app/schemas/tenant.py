from pydantic import BaseModel

class TenantBase(BaseModel):
    property_id:str
    name:str
    phone:str
    lease_start:str
    lease_end:str
    rent_paid:bool=False
    
    
class TenantCreate(TenantBase):
    pass
class TenantResponse(TenantBase):
    id:str    