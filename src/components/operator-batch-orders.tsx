"use client";

import { ArrowLeft, ClipboardList, LoaderCircle, PackageOpen, Phone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { fetchDashboardData, formatDashboardMoney } from "@/lib/dashboard-api";
import {
  formatOperatorDate,
  formatOperatorStatus,
  type OperatorBatch,
  type OperatorBatchOrder,
  type OperatorBatchOrdersSummary,
} from "@/lib/operator-dashboard";

type OrdersResponse = {
  batch: OperatorBatch;
  summary: OperatorBatchOrdersSummary;
  orders: OperatorBatchOrder[];
};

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

function DetailStatus({ status, kind }: { status: string; kind: "order" | "payment" }) {
  const classes = kind === "order" ? orderStatusClasses[status] : paymentStatusClasses[status];
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${classes ?? "bg-stone-50 text-stone-700 ring-stone-200"}`}>
      {formatOperatorStatus(status)}
    </span>
  );
}

export function OperatorBatchOrders({ batchId }: { batchId: string }) {
  const sessionReady = useDashboardSessionReady();
  const [request, setRequest] = useState<
    | { batchId: string; data: OrdersResponse }
    | { batchId: string; error: string }
    | null
  >(null);

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<OrdersResponse>(
      `/operator/batches/${encodeURIComponent(batchId)}/orders`,
      controller.signal,
    )
      .then((data) => setRequest({ batchId, data }))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setRequest({
            batchId,
            error: cause instanceof Error ? cause.message : "The batch orders could not be loaded.",
          });
        }
      })
    return () => controller.abort();
  }, [batchId, sessionReady]);

  const error = request?.batchId === batchId && "error" in request ? request.error : "";
  const data = request?.batchId === batchId && "data" in request ? request.data : null;

  if (error) {
    return (
      <section className="space-y-4">
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
        <Link href="/dashboard/operator/my-batches" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-950">
          <ArrowLeft size={16} aria-hidden="true" /> Back to my batches
        </Link>
      </section>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
    );
  }

  const stats = [
    { label: "Total orders", value: String(data.summary.totalOrders) },
    { label: "Kg sold", value: `${data.summary.totalKgSold.toLocaleString("en-BD")} kg` },
    { label: "Kg remaining", value: `${data.summary.kgLeft.toLocaleString("en-BD")} kg` },
    { label: "Revenue", value: formatDashboardMoney(data.summary.revenue) },
  ];

  return (
    <section className="space-y-5">
      <div>
        <Link href="/dashboard/operator/my-batches" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-950">
          <ArrowLeft size={16} aria-hidden="true" /> Back to my batches
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-emerald-700">Buyer orders</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">{data.batch.title}</h2>
            <p className="mt-1 text-sm text-stone-500">{data.batch.cropName} · {data.batch.district}</p>
          </div>
          {data.batch.status === "open" && (
            <Link href={`/dashboard/operator/my-batches/${encodeURIComponent(batchId)}/edit`} className="inline-flex min-h-10 items-center justify-center rounded-xl border border-emerald-200 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
              Edit batch
            </Link>
          )}
        </div>
      </div>

      <section aria-label="Batch order summary" className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-stone-500">{stat.label}</p>
            <p className="mt-2 text-xl font-extrabold text-emerald-950">{stat.value}</p>
          </article>
        ))}
      </section>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-emerald-950">Orders</h3>
          <p className="mt-0.5 text-sm text-stone-500">Contact buyers and review their delivery details.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
          <ClipboardList size={14} aria-hidden="true" /> {data.orders.length}
        </span>
      </div>

      {data.orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <PackageOpen aria-hidden="true" size={34} className="mx-auto text-stone-400" />
          <h4 className="mt-3 font-bold text-emerald-950">No orders for this batch</h4>
          <p className="mt-1 text-sm text-stone-500">Buyer orders will show here when they are placed.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Buyer</th>
                    <th scope="col" className="px-4 py-4 font-bold">Delivery</th>
                    <th scope="col" className="px-4 py-4 font-bold">Quantity</th>
                    <th scope="col" className="px-4 py-4 font-bold">Total</th>
                    <th scope="col" className="px-4 py-4 font-bold">Order status</th>
                    <th scope="col" className="px-4 py-4 font-bold">Payment</th>
                    <th scope="col" className="px-4 py-4 font-bold">Ordered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.orders.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="px-5 py-4">
                        <p className="font-bold text-stone-900">{order.buyerName}</p>
                        <a href={`tel:${order.phone}`} className="mt-1 inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:underline">
                          <Phone size={13} aria-hidden="true" /> {order.phone}
                        </a>
                      </td>
                      <td className="max-w-64 px-4 py-4">
                        <p className="font-semibold text-stone-800">{order.deliveryDistrict}</p>
                        <p className="mt-1 text-xs leading-5 text-stone-500">{order.deliveryAddress}</p>
                      </td>
                      <td className="px-4 py-4 font-semibold text-stone-700">{order.quantityKg} kg</td>
                      <td className="px-4 py-4 font-bold text-emerald-950">{formatDashboardMoney(order.totalAmount)}</td>
                      <td className="px-4 py-4"><DetailStatus status={order.status} kind="order" /></td>
                      <td className="px-4 py-4"><DetailStatus status={order.paymentStatus} kind="payment" /></td>
                      <td className="px-4 py-4 text-stone-600">{formatOperatorDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {data.orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="truncate font-bold text-stone-900">{order.buyerName}</h4>
                    <a href={`tel:${order.phone}`} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <Phone size={13} aria-hidden="true" /> {order.phone}
                    </a>
                  </div>
                  <p className="shrink-0 text-sm font-extrabold text-emerald-950">{formatDashboardMoney(order.totalAmount)}</p>
                </div>
                <div className="mt-3 rounded-xl bg-stone-50 p-3">
                  <p className="text-xs font-bold text-stone-700">{order.deliveryDistrict}</p>
                  <p className="mt-1 text-xs leading-5 text-stone-600">{order.deliveryAddress}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">{order.quantityKg} kg</span>
                  <DetailStatus status={order.status} kind="order" />
                  <DetailStatus status={order.paymentStatus} kind="payment" />
                </div>
                <p className="mt-3 text-xs text-stone-500">Ordered {formatOperatorDate(order.createdAt)}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
