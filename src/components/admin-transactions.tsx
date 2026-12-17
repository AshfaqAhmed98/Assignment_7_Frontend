"use client";

import { LoaderCircle, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { fetchDashboardData, formatDashboardMoney } from "@/lib/dashboard-api";
import { formatAdminDate, formatAdminStatus, type AdminTransaction } from "@/lib/admin-dashboard";

const filters = [
  { value: "all", label: "All statuses" },
  { value: "VALID", label: "Valid" },
  { value: "PENDING", label: "Pending" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REFUND_PENDING", label: "Refund Pending" },
] as const;

const statusClass: Record<string, string> = {
  VALID: "bg-emerald-50 text-emerald-800",
  PENDING: "bg-amber-50 text-amber-800",
  FAILED: "bg-red-50 text-red-800",
  CANCELLED: "bg-stone-100 text-stone-700",
  REFUND_PENDING: "bg-violet-50 text-violet-800",
};

type TransactionsResponse = {
  transactions: AdminTransaction[];
  totalValidRevenue: number;
};

export function AdminTransactions() {
  const sessionReady = useDashboardSessionReady();
  const [status, setStatus] = useState<(typeof filters)[number]["value"]>("all");
  const [response, setResponse] = useState<TransactionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<TransactionsResponse>(
      `/admin/transactions?status=${encodeURIComponent(status)}`,
      controller.signal,
    )
      .then(setResponse)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Transactions could not be loaded.");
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
          <p className="text-sm font-semibold text-emerald-700">Marketplace payments</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">Transactions</h2>
          <p className="mt-1 text-sm text-stone-500">Review payment attempts and valid revenue.</p>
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

      <article className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm">
        <p className="text-sm font-semibold text-emerald-800">Total valid revenue</p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950">
          {formatDashboardMoney(response?.totalValidRevenue ?? 0)}
        </p>
      </article>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : !response?.transactions.length ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <ReceiptText aria-hidden="true" size={36} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No transactions found</h3>
          <p className="mt-1 text-sm text-stone-500">There are no payments for this status.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">Transaction</th>
                  <th scope="col" className="px-4 py-4 font-bold">Buyer</th>
                  <th scope="col" className="px-4 py-4 font-bold">Operator</th>
                  <th scope="col" className="px-4 py-4 font-bold">Crop</th>
                  <th scope="col" className="px-4 py-4 font-bold">Amount</th>
                  <th scope="col" className="px-4 py-4 font-bold">Method</th>
                  <th scope="col" className="px-4 py-4 font-bold">Status</th>
                  <th scope="col" className="px-4 py-4 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {response.transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-stone-800">{transaction.tranId}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-stone-800">{transaction.buyer?.name ?? "Unknown buyer"}</p>
                      {transaction.buyer?.email && <p className="mt-0.5 text-xs text-stone-500">{transaction.buyer.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">{transaction.operator?.name ?? "Unknown operator"}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-stone-800">{transaction.crop.name}</p>
                      <p className="mt-0.5 text-xs text-stone-500">{transaction.batchTitle}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-emerald-950">{formatDashboardMoney(transaction.amount)}</td>
                    <td className="px-4 py-3.5 text-stone-700">{transaction.method}</td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass[transaction.status] ?? "bg-stone-100 text-stone-700"}`}>
                        {formatAdminStatus(transaction.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">{formatAdminDate(transaction.createdAt)}</td>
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
