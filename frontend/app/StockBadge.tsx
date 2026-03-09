import { Status } from "./product";

const colorMap: Record<Status, string> = {
  "Out of Stock": "bg-red-500/20 text-red-400",
  Critical: "bg-orange-500/20 text-orange-400",
  Low: "bg-yellow-500/20 text-yellow-400",
  "In Stock": "bg-green-500/20 text-green-400",
};

export default function StockBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colorMap[status]}`}
    >
      {status}
    </span>
  );
}
