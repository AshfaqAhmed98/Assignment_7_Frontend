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
import { DashboardStatusBadge } from "@/components/dashboard-status-badge";
import { OrderActions } from "@/components/order-actions";

const filters = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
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

  function updateReview(orderId: string, review: NonNullable<BuyerOrder["review"]>) {
    setOrders((current) =>
      current.map((order) => order.id === orderId ? { ...order, review } : order),
    );
  }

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
              <table className="w-full min-w-[1120px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Harvest</th>
                    <th scope="col" className="px-4 py-4 font-bold">Quantity</th>
                    <th scope="col" className="px-4 py-4 font-bold">Total</th>
                    <th scope="col" className="px-4 py-4 font-bold">Harvest date</th>
                    <th scope="col" className="px-4 py-4 font-bold">Order status</th>
                    <th scope="col" className="px-4 py-4 font-bold">Payment</th>
                    <th scope="col" className="px-4 py-4 font-bold">Actions</th>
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
                      <td className="px-4 py-4"><DashboardStatusBadge status={order.status} /></td>
                      <td className="px-4 py-4"><DashboardStatusBadge status={order.paymentStatus} /></td>
                      <td className="px-4 py-4">
                        <OrderActions
                          order={order}
                          onReviewed={(review) => updateReview(order.id, review)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm sm:p-4">
                <div className="flex items-start gap-3">
                  <OrderImage order={order} />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-bold leading-5 text-stone-900 sm:text-base">{order.batchTitle}</h3>
                    <p className="mt-0.5 truncate text-xs text-stone-500">{order.farmName}</p>
                    <p className="mt-1.5 text-sm font-extrabold text-emerald-900">
                      {formatDashboardMoney(order.totalAmount)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-y border-stone-100 py-2.5">
                  <p className="inline-flex items-center gap-1.5 text-xs text-stone-600">
                    <ClipboardList size={14} aria-hidden="true" />
                    {order.quantityKg} kg
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-stone-600">
                    <CalendarDays size={14} aria-hidden="true" /> {formatDate(order.harvestDate)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Order</span>
                    <DashboardStatusBadge status={order.status} />
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Payment</span>
                    <DashboardStatusBadge status={order.paymentStatus} />
                  </div>
                </div>
                {order.paymentStatus === "paid" && (
                <div className="mt-3 flex justify-end border-t border-stone-100 pt-3">
                  <OrderActions
                    order={order}
                    onReviewed={(review) => updateReview(order.id, review)}
                  />
                </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
