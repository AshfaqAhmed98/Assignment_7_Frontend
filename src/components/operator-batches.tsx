"use client";

import {
  CalendarDays,
  ClipboardList,
  LoaderCircle,
  PackageOpen,
  Pencil,
  Plus,
  Send,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { fetchDashboardData, formatDashboardMoney, mutateDashboardData } from "@/lib/dashboard-api";
import { formatOperatorDate, formatOperatorStatus, type OperatorBatch } from "@/lib/operator-dashboard";

type Confirmation = {
  batch: OperatorBatch;
  action: "delete" | "cancel";
};

const statusClasses: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  closed: "bg-amber-50 text-amber-800 ring-amber-200",
  completed: "bg-sky-50 text-sky-800 ring-sky-200",
  dispatched: "bg-violet-50 text-violet-800 ring-violet-200",
  delivered: "bg-green-50 text-green-800 ring-green-200",
  cancelled: "bg-stone-100 text-stone-700 ring-stone-200",
};

function BatchStatus({ status }: { status: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${statusClasses[status] ?? "bg-stone-50 text-stone-700 ring-stone-200"}`}>
      {formatOperatorStatus(status)}
    </span>
  );
}

function soldProgress(batch: OperatorBatch): string {
  return `${batch.soldKg.toLocaleString("en-BD")} / ${batch.totalKg.toLocaleString("en-BD")} kg sold`;
}

function BatchImage({ batch }: { batch: OperatorBatch }) {
  return batch.imageUrl ? (
    <Image
      src={batch.imageUrl}
      alt=""
      width={64}
      height={64}
      unoptimized
      className="size-14 shrink-0 rounded-xl object-cover"
    />
  ) : (
    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
      <PackageOpen size={22} aria-hidden="true" />
    </span>
  );
}

export function OperatorBatches() {
  const sessionReady = useDashboardSessionReady();
  const [batches, setBatches] = useState<OperatorBatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [isWorking, setIsWorking] = useState(false);

  const loadBatches = useCallback(async (signal?: AbortSignal) => {
    const result = await fetchDashboardData<{ batches: OperatorBatch[] }>("/operator/batches", signal);
    setBatches(result.batches);
  }, []);

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ batches: OperatorBatch[] }>("/operator/batches", controller.signal)
      .then((result) => setBatches(result.batches))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Your batches could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [sessionReady]);

  async function applyAction(action: "delete" | "cancel" | "dispatched" | "delivered", batch: OperatorBatch) {
    setIsWorking(true);
    try {
      if (action === "delete") {
        await mutateDashboardData(`/operator/batches/${encodeURIComponent(batch.id)}`, "DELETE");
      } else {
        const statusAction = action === "cancel" ? "cancelled" : action;
        await mutateDashboardData(
          `/operator/batches/${encodeURIComponent(batch.id)}/status`,
          "PATCH",
          { action: statusAction },
        );
      }
      toast.success(
        action === "delete"
          ? "Batch deleted."
          : action === "cancel"
            ? "Batch cancelled. Paid orders are marked Refund Pending."
            : `Batch marked ${formatOperatorStatus(action).toLowerCase()}.`,
      );
      setConfirmation(null);
      await loadBatches();
    } catch (cause: unknown) {
      toast.error(cause instanceof Error ? cause.message : "The batch update could not be completed.");
    } finally {
      setIsWorking(false);
    }
  }

  if (error) {
    return (
      <section className="space-y-4">
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
        <button type="button" onClick={() => { setIsLoading(true); setError(""); void loadBatches().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Your batches could not be loaded.")).finally(() => setIsLoading(false)); }} className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900">
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Harvest management</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">My Batches</h2>
          <p className="mt-1 text-sm text-stone-500">Review availability, manage orders, and update batch status.</p>
        </div>
        <Link href="/dashboard/operator/add-batch" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-bold text-white hover:bg-emerald-900">
          <Plus size={17} aria-hidden="true" /> Add a Batch
        </Link>
      </div>

      {isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : batches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <PackageOpen aria-hidden="true" size={36} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No batches yet</h3>
          <p className="mt-1 text-sm text-stone-500">Your harvest listings will appear here after you add a batch.</p>
          <Link href="/dashboard/operator/add-batch" className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-emerald-800 px-4 text-sm font-bold text-white hover:bg-emerald-900">
            Add your first batch
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white xl:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Batch</th>
                    <th scope="col" className="px-4 py-4 font-bold">Availability</th>
                    <th scope="col" className="px-4 py-4 font-bold">Price</th>
                    <th scope="col" className="px-4 py-4 font-bold">Harvest</th>
                    <th scope="col" className="px-4 py-4 font-bold">Status</th>
                    <th scope="col" className="px-4 py-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {batches.map((batch) => (
                    <tr key={batch.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <BatchImage batch={batch} />
                          <div>
                            <p className="font-bold text-stone-900">{batch.title}</p>
                            <p className="mt-0.5 text-xs text-stone-500">{batch.cropName} · {batch.category} · {batch.district}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-stone-800">{batch.availableKg.toLocaleString("en-BD")} kg left</p>
                        <p className="mt-0.5 text-xs text-stone-500">{soldProgress(batch)}</p>
                      </td>
                      <td className="px-4 py-4 font-bold text-emerald-950">{formatDashboardMoney(batch.pricePerKg)}/kg</td>
                      <td className="px-4 py-4 text-stone-600">{formatOperatorDate(batch.harvestDate)}</td>
                      <td className="px-4 py-4"><BatchStatus status={batch.status} /></td>
                      <td className="px-4 py-4">
                        <BatchActions batch={batch} isBusy={isWorking} onConfirm={setConfirmation} onAction={(action) => void applyAction(action, batch)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 xl:hidden">
            {batches.map((batch) => (
              <article key={batch.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <BatchImage batch={batch} />
                    <div className="min-w-0">
                    <h3 className="font-bold text-stone-900">{batch.title}</h3>
                    <p className="mt-1 text-xs text-stone-500">{batch.cropName} · {batch.category} · {batch.district}</p>
                    </div>
                  </div>
                  <BatchStatus status={batch.status} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-100 pt-3">
                  <div>
                    <p className="text-xs text-stone-500">Availability</p>
                    <p className="mt-1 text-sm font-bold text-stone-800">{batch.availableKg.toLocaleString("en-BD")} kg left</p>
                    <p className="mt-0.5 text-xs text-stone-500">{soldProgress(batch)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Price · Harvest</p>
                    <p className="mt-1 text-sm font-bold text-emerald-950">{formatDashboardMoney(batch.pricePerKg)}/kg</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500"><CalendarDays size={13} aria-hidden="true" />{formatOperatorDate(batch.harvestDate)}</p>
                  </div>
                </div>
                <div className="mt-4 border-t border-stone-100 pt-3">
                  <BatchActions batch={batch} isBusy={isWorking} onConfirm={setConfirmation} onAction={(action) => void applyAction(action, batch)} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {confirmation && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-stone-950/45 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="batch-confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Please confirm</p>
                <h3 id="batch-confirm-title" className="mt-1 text-xl font-extrabold text-emerald-950">
                  {confirmation.action === "delete" ? "Delete this batch?" : "Cancel this batch?"}
                </h3>
              </div>
              <button type="button" disabled={isWorking} onClick={() => setConfirmation(null)} aria-label="Close confirmation" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-50">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              {confirmation.action === "delete"
                ? `“${confirmation.batch.title}” will be permanently removed.`
                : `“${confirmation.batch.title}” will no longer be available to buyers.`}
            </p>
            {confirmation.action === "cancel" && (
              <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm leading-5 text-violet-900">
                Paid orders for this batch will be marked <strong>Refund Pending</strong>.
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" disabled={isWorking} onClick={() => setConfirmation(null)} className="min-h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50">
                Keep batch
              </button>
              <button type="button" disabled={isWorking} onClick={() => void applyAction(confirmation.action, confirmation.batch)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-60">
                {isWorking && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
                {isWorking ? "Working…" : confirmation.action === "delete" ? "Delete batch" : "Cancel batch"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

function BatchActions({
  batch,
  isBusy,
  onConfirm,
  onAction,
}: {
  batch: OperatorBatch;
  isBusy: boolean;
  onConfirm: (confirmation: Confirmation) => void;
  onAction: (action: "dispatched" | "delivered") => void;
}) {
  const canEdit = batch.status === "open";
  const canDelete = batch.status === "open" && batch.soldKg === 0;
  const canCancel = batch.status === "open";
  const canDispatch = batch.status === "open";
  const canDeliver = batch.status === "dispatched";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/dashboard/operator/my-batches/${encodeURIComponent(batch.id)}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50">
        <ClipboardList size={14} aria-hidden="true" /> View Orders
      </Link>
      {canEdit && (
        <Link href={`/dashboard/operator/my-batches/${encodeURIComponent(batch.id)}/edit`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-200 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">
          <Pencil size={14} aria-hidden="true" /> Edit
        </Link>
      )}
      {canDispatch && (
        <button type="button" disabled={isBusy} onClick={() => onAction("dispatched")} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-200 px-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 disabled:opacity-50">
          <Send size={14} aria-hidden="true" /> Dispatch
        </button>
      )}
      {canDeliver && (
        <button type="button" disabled={isBusy} onClick={() => onAction("delivered")} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-green-200 px-2.5 text-xs font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50">
          <Truck size={14} aria-hidden="true" /> Delivered
        </button>
      )}
      {canCancel && (
        <button type="button" disabled={isBusy} onClick={() => onConfirm({ batch, action: "cancel" })} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50">
          <X size={14} aria-hidden="true" /> Cancel
        </button>
      )}
      {canDelete && (
        <button type="button" disabled={isBusy} onClick={() => onConfirm({ batch, action: "delete" })} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
          <Trash2 size={14} aria-hidden="true" /> Delete
        </button>
      )}
    </div>
  );
}
