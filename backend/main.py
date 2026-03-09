from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import Product
from schemas import ProductCreate, ProductOut, LowStockProductOut
from crud import create_product, delete_product, get_all_products, get_low_stock_products


SEED_DATA = [
    {"name": "Widget A",    "current_stock": 5,   "safety_stock": 20},
    {"name": "Widget B",    "current_stock": 150, "safety_stock": 50},
    {"name": "Gadget X",    "current_stock": 3,   "safety_stock": 30},
    {"name": "Gadget Y",    "current_stock": 80,  "safety_stock": 25},
    {"name": "Component Z", "current_stock": 0,   "safety_stock": 10},
    {"name": "Part Alpha",  "current_stock": 200, "safety_stock": 100},
    {"name": "Part Beta",   "current_stock": 7,   "safety_stock": 15},
    {"name": "Module Q",    "current_stock": 45,  "safety_stock": 50},
]


def seed_database():
    """Seed the database with initial products if the table is empty."""
    from database import SessionLocal

    db = SessionLocal()
    try:
        if db.query(Product).count() == 0:
            for product_data in SEED_DATA:
                db.add(Product(**product_data))
            db.commit()
            print(f"✅ Seeded {len(SEED_DATA)} products into the database.")
        else:
            print("ℹ️  Database already contains products, skipping seed.")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield
    # Shutdown: nothing to clean up


app = FastAPI(
    title="Inventory Alert Dashboard API",
    description="API for monitoring low-stock inventory items",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/products", response_model=list[ProductOut])
def read_all_products(db: Session = Depends(get_db)):
    """Return all products."""
    return get_all_products(db)


@app.post("/products", response_model=ProductOut, status_code=201)
def create_new_product(payload: ProductCreate, db: Session = Depends(get_db)):
    """Create a new product."""
    return create_product(db, payload.name, payload.current_stock, payload.safety_stock)


@app.delete("/products/{product_id}", status_code=204)
def delete_existing_product(product_id: int, db: Session = Depends(get_db)):
    """Delete a product by ID."""
    if not delete_product(db, product_id):
        raise HTTPException(status_code=404, detail="Product not found")


@app.get("/products/low-stock", response_model=list[LowStockProductOut])
def read_low_stock_products(db: Session = Depends(get_db)):
    """Return products where current_stock < safety_stock, with a computed deficit field."""
    products = get_low_stock_products(db)
    results = []
    for p in products:
        results.append(
            LowStockProductOut(
                id=p.id,
                name=p.name,
                current_stock=p.current_stock,
                safety_stock=p.safety_stock,
                deficit=p.safety_stock - p.current_stock,
            )
        )
    return results
