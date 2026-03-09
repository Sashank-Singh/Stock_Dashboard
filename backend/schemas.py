from pydantic import BaseModel


class ProductCreate(BaseModel):
    name: str
    current_stock: int
    safety_stock: int


class ProductOut(BaseModel):
    id: int
    name: str
    current_stock: int
    safety_stock: int

    class Config:
        from_attributes = True


class LowStockProductOut(ProductOut):
    deficit: int
