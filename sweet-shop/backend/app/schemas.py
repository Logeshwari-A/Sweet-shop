from pydantic import BaseModel, Field, EmailStr
from typing import Optional, Literal, List
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    admin_secret: Optional[str] = None

class UserOut(BaseModel):
    id: str
    username: str
    email: EmailStr
    is_admin: bool = False

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class SweetIn(BaseModel):
    name: str
    category: str
    price: float
    quantity: int = Field(ge=0)

class SweetOut(SweetIn):
    id: str

class PurchaseIn(BaseModel):
    amount: int = Field(gt=0)

class RestockIn(BaseModel):
    amount: int = Field(gt=0)

class OrderItem(BaseModel):
    id: str
    name: str
    price: float
    qty: int = Field(gt=0)

class CheckoutIn(BaseModel):
    items: List[OrderItem]
    payment_method: Literal['cod','upi','card']
    address: Optional[str] = None

class OrderOut(BaseModel):
    id: str
    user_id: str
    items: List[OrderItem]
    amount: float
    status: Literal['placed','paid']
    created_at: str
