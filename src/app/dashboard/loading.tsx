import { LoaderCircle } from "lucide-react";

export default function DashboardLoading() {
  return (
    <section
      role="status"
      aria-label="Loading dashboard"
      className="min-h-[55vh] animate-pulse space-y-6"
    >
      <div className="h-40 rounded-[26px] bg-emerald-900/10" />
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <div className="h-4 w-28 rounded bg-stone-900/10" />
            <div className="mt-5 h-7 w-20 rounded bg-emerald-900/10" />
          </div>
        ))}
      </div>
      <div className="flex min-h-40 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
      <span className="sr-only">Loading dashboard content…</span>
    </section>
  );
}
