from pydantic import BaseModel,EmailStr
from uuid import UUID

class UserCreate(BaseModel):
    email:EmailStr
    name:str
    password:str
    
class UserResponse(BaseModel):
    id:UUID
    email:EmailStr   
    password:str
    
class LoginRequest(BaseModel):
    email:EmailStr
    password:str
    
class TokenResponse(BaseModel):
    access_token:str
    token_type:str='bearer'         