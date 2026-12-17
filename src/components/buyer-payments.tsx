"use client";

import { CreditCard, LoaderCircle, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import {
  fetchDashboardData,
  formatDashboardMoney,
  type BuyerPayment,
} from "@/lib/dashboard-api";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";

const paymentStatusClasses: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  VALID: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  FAILED: "bg-red-50 text-red-800 ring-red-200",
  CANCELLED: "bg-stone-100 text-stone-700 ring-stone-200",
  REFUND_PENDING: "bg-violet-50 text-violet-800 ring-violet-200",
};

const paymentStatusLabels: Record<string, string> = {
  REFUND_PENDING: "Refund Pending",
};

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
        paymentStatusClasses[status] ?? "bg-stone-50 text-stone-700 ring-stone-200"
      }`}
    >
      {paymentStatusLabels[status] ?? status}
    </span>
  );
}

export function BuyerPayments() {
  const sessionReady = useDashboardSessionReady();
  const [payments, setPayments] = useState<BuyerPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ payments: BuyerPayment[] }>("/payments", controller.signal)
      .then((result) => setPayments(result.payments))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Payment history could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [sessionReady]);

  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-emerald-700">Transactions</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">
          Payment History
        </h2>
        <p className="mt-1 text-sm text-stone-500">A record of payment attempts for your harvest orders.</p>
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">
          {error}
        </p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <ReceiptText aria-hidden="true" size={34} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No payments yet</h3>
          <p className="mt-1 text-sm text-stone-500">Your SSLCommerz transactions will appear here.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Batch / Crop</th>
                    <th scope="col" className="px-4 py-4 font-bold">Amount</th>
                    <th scope="col" className="px-4 py-4 font-bold">Transaction ID</th>
                    <th scope="col" className="px-4 py-4 font-bold">Method</th>
                    <th scope="col" className="px-4 py-4 font-bold">Status</th>
                    <th scope="col" className="px-4 py-4 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="px-5 py-4">
                        <p className="font-bold text-stone-900">{payment.batchTitle}</p>
                        <p className="mt-0.5 text-xs text-stone-500">{payment.cropName}</p>
                      </td>
                      <td className="px-4 py-4 font-bold text-emerald-950">
                        {formatDashboardMoney(payment.amount)}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-stone-600">{payment.tranId}</td>
                      <td className="px-4 py-4 text-stone-600">{payment.method}</td>
                      <td className="px-4 py-4"><PaymentStatusBadge status={payment.status} /></td>
                      <td className="px-4 py-4 text-stone-600">{formatDate(payment.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 md:hidden">
            {payments.map((payment) => (
              <article key={payment.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                      <CreditCard size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-stone-900">{payment.batchTitle}</h3>
                      <p className="mt-0.5 text-xs text-stone-500">{payment.cropName}</p>
                    </div>
                  </div>
                  <PaymentStatusBadge status={payment.status} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-100 pt-3">
                  <div>
                    <p className="text-xs text-stone-500">Amount</p>
                    <p className="mt-1 text-sm font-bold text-emerald-950">
                      {formatDashboardMoney(payment.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Method</p>
                    <p className="mt-1 text-sm font-semibold text-stone-700">{payment.method}</p>
                  </div>
                </div>
                <p className="mt-3 break-all font-mono text-xs text-stone-500">
                  {payment.tranId}
                </p>
                <p className="mt-2 text-xs text-stone-500">{formatDate(payment.createdAt)}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
