"use client";

export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="h-5 w-32 rounded bg-zinc-800" />
        <div className="h-6 w-16 rounded-full bg-zinc-800" />
      </div>
      <div className="mb-4 grid grid-cols-3 gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="mb-1 h-3 w-12 rounded bg-zinc-800" />
            <div className="h-7 w-10 rounded bg-zinc-800" />
          </div>
        ))}
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-800" />
      <div className="mt-1 ml-auto h-3 w-24 rounded bg-zinc-800" />
    </div>
  );
}
