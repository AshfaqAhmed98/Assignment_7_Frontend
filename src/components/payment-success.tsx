"use client";

import { CheckCircle2, CircleAlert, LoaderCircle, PackageCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";
import { formatDashboardMoney } from "@/lib/dashboard-api";

type PaymentOrder = {
  batchId: string;
  batchTitle: string;
  quantityKg: number;
  totalAmount: number;
  tranId: string;
  status: string;
  paymentStatus: "paid" | "refund_pending";
};

function isPaymentOrder(value: unknown): value is { order: PaymentOrder } {
  if (typeof value !== "object" || value === null || !("order" in value)) return false;
  const order = value.order;
  return (
    typeof order === "object" &&
    order !== null &&
    "batchId" in order &&
    typeof order.batchId === "string" &&
    "batchTitle" in order &&
    typeof order.batchTitle === "string" &&
    "quantityKg" in order &&
    typeof order.quantityKg === "number" &&
    "totalAmount" in order &&
    typeof order.totalAmount === "number" &&
    "tranId" in order &&
    typeof order.tranId === "string" &&
    "paymentStatus" in order &&
    (order.paymentStatus === "paid" || order.paymentStatus === "refund_pending")
  );
}

export function PaymentSuccess({
  tranId,
  refundPending = false,
}: {
  tranId: string;
  refundPending?: boolean;
}) {
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [error, setError] = useState(
    tranId ? "" : "The transaction reference is missing.",
  );
  const [attempt, setAttempt] = useState(0);
  const hasRefundPending = refundPending || order?.paymentStatus === "refund_pending";

  useEffect(() => {
    if (!tranId) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setError("Your payment may be complete, but order confirmation is taking longer than expected. Check My Orders or retry.");
    }, 15_000);
    void authenticatedFetch(`/api/orders/${encodeURIComponent(tranId)}`, {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }
        if (!response.ok) {
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "message" in payload &&
            typeof payload.message === "string"
              ? payload.message
              : "Order details could not be loaded.";
          throw new Error(message);
        }
        if (!isPaymentOrder(payload)) {
          throw new Error("The payment result is not available yet. Refresh this page shortly.");
        }
        setOrder(payload.order);
        if (payload.order.paymentStatus === "refund_pending") {
          toast.error(
            "Your payment was validated, but the batch sold out. A refund is pending.",
            { id: `payment-refund-pending-${tranId}` },
          );
        } else {
          toast.success("Your payment was confirmed.", { id: `payment-success-${tranId}` });
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          const message = cause instanceof Error ? cause.message : "Order details could not be loaded.";
          setError(message);
          if (!refundPending) {
            toast.error(message, { id: `payment-result-error-${tranId}` });
          }
        }
      })
      .finally(() => {
        window.clearTimeout(timeout);
      });

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt, refundPending, tranId]);

  function retryOrderLookup() {
    setError("");
    setAttempt((current) => current + 1);
  }

  return (
    <main className="flex-1 bg-[#fbfaf5] px-5 py-16 sm:px-8 sm:py-24">
      <section className="mx-auto max-w-xl rounded-[28px] border border-stone-200 bg-white p-7 text-center shadow-[0_24px_70px_-45px_rgba(27,65,41,0.3)] sm:p-10">
        {hasRefundPending ? (
          <CircleAlert aria-hidden="true" size={52} className="mx-auto text-violet-700" />
        ) : error ? (
          <PackageCheck aria-hidden="true" size={52} className="mx-auto text-amber-600" />
        ) : order ? (
          <CheckCircle2 aria-hidden="true" size={52} className="mx-auto text-emerald-700" />
        ) : (
          <LoaderCircle aria-hidden="true" size={42} className="mx-auto animate-spin text-emerald-700" />
        )}
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-emerald-950">
          {hasRefundPending
            ? "Refund pending"
            : error
            ? "Payment details unavailable"
            : order
              ? "Payment received"
              : "Confirming your payment"}
        </h1>
        <p className="mt-3 leading-7 text-stone-600">
          {hasRefundPending
            ? "Your payment was validated, but another buyer took the remaining stock. Your order is cancelled and a refund is pending."
            : error
            ? error
            : order
              ? "Your pre-order is confirmed. The farm will prepare your harvest."
              : "Please wait while we load your confirmed order details."}
        </p>

        {order && (
          <dl className="mt-6 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-stone-50 text-left">
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-stone-500">Harvest</dt>
              <dd className="text-right text-sm font-bold text-stone-900">{order.batchTitle}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-stone-500">Quantity</dt>
              <dd className="text-sm font-bold text-stone-900">{order.quantityKg} kg</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-stone-500">Amount paid</dt>
              <dd className="text-sm font-bold text-emerald-900">{formatDashboardMoney(order.totalAmount)}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-stone-500">Transaction ID</dt>
              <dd className="break-all text-right font-mono text-xs font-bold text-stone-900">{order.tranId}</dd>
            </div>
          </dl>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          {error && tranId && (
            <button type="button" onClick={retryOrderLookup} className="kh-button-secondary">
              Retry confirmation
            </button>
          )}
          <Link
            href="/dashboard/user/orders"
            className="kh-button-primary"
          >
            <PackageCheck size={17} aria-hidden="true" /> My Orders
          </Link>
          {order && (
            <Link
              href={`/batches/${encodeURIComponent(order.batchId)}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-200 px-6 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              View harvest
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
