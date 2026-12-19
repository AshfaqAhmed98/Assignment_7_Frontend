"use client";

import { Boxes, ChartNoAxesColumnIncreasing, LoaderCircle, UsersRound, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { fetchDashboardData, formatDashboardMoney } from "@/lib/dashboard-api";
import type { AdminOverviewData } from "@/lib/admin-dashboard";

const cards = [
  {
    label: "Total Users",
    key: "totalUsers",
    hint: "All registered marketplace accounts",
    icon: UsersRound,
    tone: "bg-sky-50 text-sky-800 kh-dashboard-stat-icon--sky",
  },
  {
    label: "Total Operators",
    key: "totalOperators",
    hint: "Registered operator accounts",
    icon: ChartNoAxesColumnIncreasing,
    tone: "bg-emerald-50 text-emerald-800 kh-dashboard-stat-icon--emerald",
  },
  {
    label: "Total Batches",
    key: "totalBatches",
    hint: "All harvest listings",
    icon: Boxes,
    tone: "bg-lime-50 text-lime-900 kh-dashboard-stat-icon--lime",
  },
  {
    label: "Total Revenue",
    key: "totalRevenue",
    hint: "Valid payments",
    icon: Wallet,
    tone: "bg-amber-50 text-amber-800 kh-dashboard-stat-icon--amber",
  },
] as const;

export function AdminOverview() {
  const sessionReady = useDashboardSessionReady();
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ overview: AdminOverviewData }>(
      "/admin/overview",
      controller.signal,
    )
      .then((result) => setOverview(result.overview))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Admin analytics could not be loaded.");
        }
      });
    return () => controller.abort();
  }, [sessionReady]);

  if (error) {
    return (
      <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">
        {error}
      </p>
    );
  }

  if (!overview) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-[0_24px_70px_-45px_rgba(4,60,42,0.65)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-200">Admin dashboard</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Marketplace analytics</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Monitor users, operator verification, harvest listings, and payment activity.
        </p>
      </section>

      <section aria-label="Marketplace overview statistics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, key, hint, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-stone-500">{label}</p>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950">
                  {key === "totalRevenue"
                    ? formatDashboardMoney(overview.totalRevenue)
                    : overview[key].toLocaleString("en-BD")}
                </p>
              </div>
              <span className={`kh-dashboard-stat-icon flex size-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs text-stone-500">
              {key === "totalOperators"
                ? `${overview.operatorsAwaitingVerification.toLocaleString("en-BD")} waiting for verification`
                : hint}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Payments</p>
          <h3 className="mt-1 text-xl font-extrabold text-emerald-950">Revenue by crop category</h3>
          <p className="mt-1 text-sm text-stone-500">Valid payment totals across the marketplace.</p>
        </div>
        {overview.chart.length === 0 ? (
          <p className="mt-8 rounded-xl bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
            Revenue data will appear when valid payments are recorded.
          </p>
        ) : (
          <div
            role="img"
            aria-label={`Revenue by crop category: ${overview.chart
              .map(({ label, value }) => `${label}, ${formatDashboardMoney(value)}`)
              .join("; ")}`}
            className="mt-8 flex h-64 items-end gap-3 overflow-x-auto border-b border-l border-stone-200 px-3 pb-0 sm:gap-6"
          >
            {overview.chart.map(({ label, value }) => {
              const maxValue = Math.max(...overview.chart.map((item) => item.value), 1);
              const height = Math.max((value / maxValue) * 100, 2);
              return (
                <div key={label} className="flex h-full min-w-20 flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-center text-[11px] font-semibold text-stone-600">
                    {formatDashboardMoney(value)}
                  </span>
                  <div
                    className="w-full max-w-20 rounded-t-lg bg-gradient-to-t from-emerald-800 to-lime-500"
                    style={{ height: `${height}%` }}
                    aria-hidden="true"
                  />
                  <span className="w-full truncate pb-2 text-center text-xs font-medium text-stone-600">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
