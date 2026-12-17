"use client";

import { CalendarDays, ClipboardList, LoaderCircle, PackageOpen } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  fetchDashboardData,
  formatDashboardMoney,
  type BuyerOrder,
} from "@/lib/dashboard-api";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";

const filters = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

const orderStatusClasses: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  dispatched: "bg-sky-50 text-sky-800 ring-sky-200",
  delivered: "bg-green-50 text-green-800 ring-green-200",
  cancelled: "bg-stone-100 text-stone-700 ring-stone-200",
  failed: "bg-red-50 text-red-800 ring-red-200",
};

const paymentStatusClasses: Record<string, string> = {
  unpaid: "bg-amber-50 text-amber-800 ring-amber-200",
  paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  refund_pending: "bg-violet-50 text-violet-800 ring-violet-200",
  failed: "bg-red-50 text-red-800 ring-red-200",
  cancelled: "bg-stone-100 text-stone-700 ring-stone-200",
};

function formatStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
}

function StatusBadge({ status, kind }: { status: string; kind: "order" | "payment" }) {
  const classes =
    kind === "order" ? orderStatusClasses[status] : paymentStatusClasses[status];
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold capitalize ring-1 ring-inset ${
        classes ?? "bg-stone-50 text-stone-700 ring-stone-200"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function OrderImage({ order }: { order: BuyerOrder }) {
  if (order.batchImageUrl) {
    return (
      <Image
        src={order.batchImageUrl}
        alt=""
        width={64}
        height={64}
        unoptimized
        className="size-14 shrink-0 rounded-xl object-cover"
      />
    );
  }
  return (
    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
      <PackageOpen size={22} aria-hidden="true" />
    </span>
  );
}

export function BuyerOrders() {
  const sessionReady = useDashboardSessionReady();
  const [status, setStatus] = useState<(typeof filters)[number]["value"]>("all");
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ orders: BuyerOrder[] }>(
      `/orders?status=${encodeURIComponent(status)}`,
      controller.signal,
    )
      .then((result) => setOrders(result.orders))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Orders could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [sessionReady, status]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Order history</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">
            My Orders
          </h2>
          <p className="mt-1 text-sm text-stone-500">Follow each harvest from payment to delivery.</p>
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
            {filters.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">
          {error}
        </p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <ClipboardList aria-hidden="true" size={34} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No orders found</h3>
          <p className="mt-1 text-sm text-stone-500">
            {status === "all" ? "Your pre-orders will appear here." : `There are no ${status} orders yet.`}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Harvest</th>
                    <th scope="col" className="px-4 py-4 font-bold">Quantity</th>
                    <th scope="col" className="px-4 py-4 font-bold">Total</th>
                    <th scope="col" className="px-4 py-4 font-bold">Harvest date</th>
                    <th scope="col" className="px-4 py-4 font-bold">Order status</th>
                    <th scope="col" className="px-4 py-4 font-bold">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-middle">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <OrderImage order={order} />
                          <div>
                            <p className="font-bold text-stone-900">{order.batchTitle}</p>
                            <p className="mt-0.5 text-xs text-stone-500">{order.farmName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-semibold text-stone-700">{order.quantityKg} kg</td>
                      <td className="px-4 py-4 font-bold text-emerald-950">{formatDashboardMoney(order.totalAmount)}</td>
                      <td className="px-4 py-4 text-stone-600">{formatDate(order.harvestDate)}</td>
                      <td className="px-4 py-4"><StatusBadge status={order.status} kind="order" /></td>
                      <td className="px-4 py-4"><StatusBadge status={order.paymentStatus} kind="payment" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <OrderImage order={order} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-stone-900">{order.batchTitle}</h3>
                    <p className="mt-0.5 truncate text-xs text-stone-500">{order.farmName}</p>
                    <p className="mt-2 text-sm font-extrabold text-emerald-900">
                      {formatDashboardMoney(order.totalAmount)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-100 pt-3">
                  <p className="text-xs text-stone-500">{order.quantityKg} kg</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                    <CalendarDays size={14} aria-hidden="true" /> {formatDate(order.harvestDate)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={order.status} kind="order" />
                  <StatusBadge status={order.paymentStatus} kind="payment" />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
