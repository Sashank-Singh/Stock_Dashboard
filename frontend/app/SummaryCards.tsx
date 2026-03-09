"use client";

import { Product, getStatus, getDeficit } from "./product";

export default function SummaryCards({ products }: { products: Product[] }) {
  const outOfStock = products.filter((p) => getStatus(p) === "Out of Stock").length;
  const critical = products.filter((p) => getStatus(p) === "Critical").length;
  const low = products.filter((p) => getStatus(p) === "Low").length;
  const inStock = products.filter((p) => getStatus(p) === "In Stock").length;
  const lowStockProducts = products.filter((p) => getStatus(p) !== "In Stock");
  const avgDeficit =
    lowStockProducts.length > 0
      ? Math.round(lowStockProducts.reduce((sum, p) => sum + getDeficit(p), 0) / lowStockProducts.length)
      : 0;

  const cards = [
    { label: "Total Products", value: products.length, color: "text-zinc-100", bg: "border-zinc-700" },
    { label: "In Stock", value: inStock, color: "text-green-400", bg: "border-green-500/40" },
    { label: "Low Stock", value: low, color: "text-yellow-400", bg: "border-yellow-500/40" },
    { label: "Critical", value: critical, color: "text-orange-400", bg: "border-orange-500/40" },
    { label: "Out of Stock", value: outOfStock, color: "text-red-400", bg: "border-red-500/40" },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border bg-zinc-900 p-4 ${card.bg}`}
        >
          <p className="text-xs font-medium text-zinc-500">{card.label}</p>
          <p className={`mt-1 text-2xl font-bold ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
