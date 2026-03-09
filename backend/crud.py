from sqlalchemy.orm import Session
from sqlalchemy import cast, Float

from models import Product


def create_product(db: Session, name: str, current_stock: int, safety_stock: int) -> Product:
    product = Product(name=name, current_stock=current_stock, safety_stock=safety_stock)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int) -> bool:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        return False
    db.delete(product)
    db.commit()
    return True


def get_all_products(db: Session) -> list[Product]:
    return db.query(Product).all()


def get_low_stock_products(db: Session) -> list[Product]:
    return (
        db.query(Product)
        .filter(Product.current_stock < Product.safety_stock)
        .order_by(
            (cast(Product.current_stock, Float) / cast(Product.safety_stock, Float)).asc()
        )
        .all()
    )
