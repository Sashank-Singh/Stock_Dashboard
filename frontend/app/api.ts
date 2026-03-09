import { Product } from "./product";

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("http://localhost:8000/products", {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status}`);
  }

  return res.json();
}
