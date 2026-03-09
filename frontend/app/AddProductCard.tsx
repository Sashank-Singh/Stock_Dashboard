"use client";

import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

interface AddProductCardProps {
  onProductAdded: () => void;
}

export default function AddProductCard({ onProductAdded }: AddProductCardProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [currentStock, setCurrentStock] = useState("");
  const [safetyStock, setSafetyStock] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setCurrentStock("");
    setSafetyStock("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Product name is required");
      return;
    }

    const cs = parseInt(currentStock, 10);
    const ss = parseInt(safetyStock, 10);

    if (isNaN(cs) || cs < 0) {
      setError("Current stock must be a non-negative number");
      return;
    }
    if (isNaN(ss) || ss < 0) {
      setError("Safety stock must be a non-negative number");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          current_stock: cs,
          safety_stock: ss,
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(body || `Error ${res.status}`);
      }

      reset();
      setOpen(false);
      onProductAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add product");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900/50 p-5 text-zinc-500 transition-colors hover:border-blue-500 hover:text-blue-400"
      >
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        <span className="text-sm font-medium">Add Product</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-blue-500/40 bg-zinc-900 p-5 shadow-lg"
    >
      <h3 className="text-sm font-semibold text-zinc-300">New Product</h3>

      {error && (
        <p className="rounded-lg bg-red-900/30 px-3 py-1.5 text-xs text-red-400">{error}</p>
      )}

      <input
        type="text"
        placeholder="Product name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
        className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-blue-500"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Current Stock</label>
          <input
            type="number"
            min="0"
            placeholder="0"
            value={currentStock}
            onChange={(e) => setCurrentStock(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Safety Stock</label>
          <input
            type="number"
            min="0"
            placeholder="0"
            value={safetyStock}
            onChange={(e) => setSafetyStock(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add"}
        </button>
        <button
          type="button"
          onClick={() => { reset(); setOpen(false); }}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-400 transition-colors hover:bg-zinc-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
