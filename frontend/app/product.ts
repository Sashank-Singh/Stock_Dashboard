export interface Product {
  id: number;
  name: string;
  current_stock: number;
  safety_stock: number;
}

export type Status = "Out of Stock" | "Critical" | "Low" | "In Stock";

export function getStatus(p: Product): Status {
  if (p.current_stock === 0) return "Out of Stock";
  if (p.current_stock <= p.safety_stock * 0.5) return "Critical";
  if (p.current_stock < p.safety_stock) return "Low";
  return "In Stock";
}

export function getDeficit(p: Product): number {
  return Math.max(p.safety_stock - p.current_stock, 0);
}
