const statusClasses: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  open: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  valid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  unpaid: "bg-amber-50 text-amber-800 ring-amber-200",
  dispatched: "bg-sky-50 text-sky-800 ring-sky-200",
  refund_pending: "bg-violet-50 text-violet-800 ring-violet-200",
  failed: "bg-red-50 text-red-800 ring-red-200",
  closed: "bg-stone-100 text-stone-700 ring-stone-200",
  cancelled: "bg-stone-100 text-stone-700 ring-stone-200",
  canceled: "bg-stone-100 text-stone-700 ring-stone-200",
  inactive: "bg-stone-100 text-stone-700 ring-stone-200",
  sold_out: "bg-stone-100 text-stone-700 ring-stone-200",
};

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function formatStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function DashboardStatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const key = normalizeStatus(status);
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
        statusClasses[key] ?? "bg-stone-50 text-stone-700 ring-stone-200"
      }`}
    >
      {label ?? formatStatus(status)}
    </span>
  );
}
