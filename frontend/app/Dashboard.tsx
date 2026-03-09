"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Product, getStatus, getDeficit } from "./product";
import SummaryCards from "./SummaryCards";
import FilterBar, { StatusFilter, SortOption } from "./FilterBar";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import AddProductCard from "./AddProductCard";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";
const REFRESH_INTERVAL = 30_000; // 30 seconds

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Filter & sort state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("deficit");

  const fetchData = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data: Product[] = await res.json();
      setProducts(data);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => fetchData(false), REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Filtered & sorted products
  const filtered = useMemo(() => {
    let result = [...products];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }

    // Status filter
    if (statusFilter !== "All") {
      result = result.filter((p) => getStatus(p) === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "deficit") return getDeficit(b) - getDeficit(a);
      if (sortBy === "current_stock") return a.current_stock - b.current_stock;
      return b.safety_stock - a.safety_stock;
    });

    return result;
  }, [products, search, statusFilter, sortBy]);

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-100">Inventory Dashboard</h1>
            <p className="text-sm text-zinc-500">
              {lastUpdated
                ? `Last updated: ${lastUpdated.toLocaleTimeString()} · Auto-refreshes every 30s`
                : "Loading..."}
            </p>
          </div>
          <button
            onClick={() => fetchData(false)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-700 disabled:opacity-50"
          >
            <svg
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-900/20 p-4">
            <p className="text-sm font-medium text-red-400">
              Failed to load data: {error}
            </p>
            <button
              onClick={() => fetchData(true)}
              className="mt-2 text-sm text-red-300 underline hover:text-red-200"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading ? (
          <>
            <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                  <div className="mb-2 h-3 w-16 rounded bg-zinc-800" />
                  <div className="h-7 w-12 rounded bg-zinc-800" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Summary cards */}
            <SummaryCards products={products} />

            {/* Filters */}
            {products.length > 0 && (
              <FilterBar
                search={search}
                onSearchChange={setSearch}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
            )}

            {/* Content */}
            {products.length === 0 ? (
              <div className="space-y-5">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
                  <p className="text-lg text-zinc-400">
                    No products yet. Add your first product below.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  <AddProductCard onProductAdded={() => fetchData(false)} />
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
                <p className="text-zinc-400">No products match your filters.</p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-zinc-500">
                  Showing {filtered.length} of {products.length} product{products.length !== 1 ? "s" : ""}
                </p>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((product) => (
                    <ProductCard key={product.id} product={product} onDelete={() => fetchData(false)} />
                  ))}
                  <AddProductCard onProductAdded={() => fetchData(false)} />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
