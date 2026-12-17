"use client";

import { LoaderCircle, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { fetchDashboardData } from "@/lib/dashboard-api";
import { formatAdminDate, formatAdminStatus, type AdminBatch } from "@/lib/admin-dashboard";

const filters = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
  { value: "completed", label: "Completed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const statusClass: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-800",
  closed: "bg-amber-50 text-amber-800",
  completed: "bg-sky-50 text-sky-800",
  dispatched: "bg-violet-50 text-violet-800",
  delivered: "bg-green-50 text-green-800",
  cancelled: "bg-stone-100 text-stone-700",
};

export function AdminBatches() {
  const sessionReady = useDashboardSessionReady();
  const [status, setStatus] = useState<(typeof filters)[number]["value"]>("all");
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ batches: AdminBatch[] }>(
      `/admin/batches?status=${encodeURIComponent(status)}`,
      controller.signal,
    )
      .then((result) => setBatches(result.batches))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Batches could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [status, sessionReady]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Marketplace inventory</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">All Batches</h2>
          <p className="mt-1 text-sm text-stone-500">Read-only oversight of harvest listings and their operators.</p>
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-stone-700">
          Status
          <select
            value={status}
            onChange={(event) => {
              const nextStatus = filters.find((filter) => filter.value === event.target.value);
              if (!nextStatus) return;
              setIsLoading(true);
              setError("");
              setStatus(nextStatus.value);
            }}
            className="h-11 min-w-40 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          >
            {filters.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
          </select>
        </label>
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : batches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <PackageOpen aria-hidden="true" size={36} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No batches found</h3>
          <p className="mt-1 text-sm text-stone-500">There are no batches for this status.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">Batch</th>
                  <th scope="col" className="px-4 py-4 font-bold">Operator</th>
                  <th scope="col" className="px-4 py-4 font-bold">Harvest</th>
                  <th scope="col" className="px-4 py-4 font-bold">Sold / total</th>
                  <th scope="col" className="px-4 py-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <PackageOpen size={20} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-bold text-stone-900">{batch.title}</p>
                          <p className="mt-0.5 text-xs text-stone-500">{batch.crop.name} · {batch.crop.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-stone-800">{batch.operator.name}</p>
                      <p className="mt-0.5 text-xs text-stone-500">{batch.operator.farmName}</p>
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">{formatAdminDate(batch.harvestDate)}</td>
                    <td className="px-4 py-3.5 font-semibold text-stone-800">
                      {batch.soldKg.toLocaleString("en-BD")} / {batch.totalKg.toLocaleString("en-BD")} kg
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass[batch.status] ?? "bg-stone-100 text-stone-700"}`}>
                        {formatAdminStatus(batch.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
