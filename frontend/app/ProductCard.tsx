"use client";

import { useState } from "react";
import { Product, getStatus, getDeficit } from "./product";
import StockBadge from "./StockBadge";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

interface ProductCardProps {
  product: Product;
  onDelete?: (id: number) => void;
}

export default function ProductCard({ product, onDelete }: ProductCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const status = getStatus(product);
  const deficit = getDeficit(product);
  const progress = product.safety_stock > 0
    ? Math.min((product.current_stock / product.safety_stock) * 100, 100)
    : 0;

  const progressColor =
    status === "In Stock"
      ? "from-green-500 to-emerald-400"
      : "from-red-500 to-yellow-500";

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await fetch(`${API_BASE}/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) {
        throw new Error(`Error ${res.status}`);
      }
      onDelete?.(product.id);
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className="group relative rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-lg">
      {/* Confirm delete bar */}
      {confirming && (
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-red-500/30 bg-red-950/90 px-4 py-2 backdrop-blur-sm">
          <span className="text-xs text-red-300">Delete this product?</span>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-500 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Yes"}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="rounded-md bg-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-600"
            >
              No
            </button>
          </div>
        </div>
      )}

      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-100 truncate pr-2">{product.name}</h3>
        <div className="flex items-center gap-2 shrink-0">
          <StockBadge status={status} />
          {onDelete && !confirming && (
            <button
              onClick={() => setConfirming(true)}
              className="rounded-lg p-1.5 text-zinc-600 opacity-0 transition-all hover:bg-red-900/30 hover:text-red-400 group-hover:opacity-100"
              title="Delete product"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-zinc-500">Current</p>
          <p className="text-xl font-bold text-zinc-100">{product.current_stock}</p>
        </div>
        <div>
          <p className="text-zinc-500">Safety</p>
          <p className="text-xl font-bold text-zinc-100">{product.safety_stock}</p>
        </div>
        <div>
          <p className="text-zinc-500">Deficit</p>
          <p className={`text-xl font-bold ${deficit > 0 ? "text-red-400" : "text-green-400"}`}>
            {deficit}
          </p>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${progressColor} transition-all`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-1 text-right text-xs text-zinc-500">
        {progress.toFixed(0)}% of safety stock
      </p>
    </div>
  );
}
