"use client";

import { Activity, Leaf, LoaderCircle, PackagePlus, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDashboardSession } from "@/components/dashboard-session-context";
import {
  DashboardBarChart,
  DashboardChartControls,
} from "@/components/dashboard-bar-chart";
import {
  DashboardTrendChart,
  type DashboardTrendPoint,
} from "@/components/dashboard-trend-chart";
import { fetchDashboardData, formatDashboardMoney } from "@/lib/dashboard-api";
import type { OperatorOverview as Overview } from "@/lib/operator-dashboard";

type OverviewResponse = { overview: Overview };

const cards = [
  {
    label: "Total Batches",
    key: "totalBatches",
    hint: "All harvest batches you have listed",
    icon: Leaf,
    tone: "bg-sky-50 text-sky-800 kh-dashboard-stat-icon--sky",
  },
  {
    label: "Open Batches",
    key: "openBatches",
    hint: "Currently available to buyers",
    icon: Activity,
    tone: "bg-emerald-50 text-emerald-800 kh-dashboard-stat-icon--emerald",
  },
  {
    label: "Total Kg Sold",
    key: "totalKgSold",
    hint: "Quantity sold across your batches",
    icon: PackagePlus,
    tone: "bg-lime-50 text-lime-900 kh-dashboard-stat-icon--lime",
  },
  {
    label: "Total Revenue",
    key: "totalRevenue",
    hint: "Revenue from your harvest orders",
    icon: Wallet,
    tone: "bg-amber-50 text-amber-800 kh-dashboard-stat-icon--amber",
  },
] as const;

export function OperatorOverview() {
  const session = useDashboardSession();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [chartMetric, setChartMetric] = useState<"revenue" | "kilograms">("revenue");

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    void fetchDashboardData<OverviewResponse>("/operator/overview", controller.signal)
      .then((result) => setOverview(result.overview))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Dashboard data could not be loaded.");
        }
      });
    return () => controller.abort();
  }, [session]);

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

  const batchRevenue = Array.isArray(overview.batchRevenue)
    ? overview.batchRevenue
    : [];
  const hasBatchRevenue = batchRevenue.length > 0;
  const hasBatchKilograms =
    hasBatchRevenue && batchRevenue.every((batch) => Number.isFinite(batch.kilograms));
  const hasBatchBreakdown =
    chartMetric === "revenue" ? hasBatchRevenue : hasBatchKilograms;
  const aggregateValue =
    chartMetric === "revenue" ? overview.totalRevenue : overview.totalKgSold;
  const chartData = hasBatchBreakdown
    ? batchRevenue.map((batch) => ({
        label: batch.label,
        value: chartMetric === "revenue" ? batch.value : batch.kilograms ?? 0,
      }))
    : [];
  const hasAggregateData = Number.isFinite(aggregateValue) && aggregateValue > 0;
  const formatChartValue = (value: number) =>
    chartMetric === "revenue"
      ? formatDashboardMoney(value)
      : `${value.toLocaleString("en-BD", { maximumFractionDigits: 1 })} kg`;
  const monthlyPerformance = Array.isArray(overview.monthlyPerformance)
    ? overview.monthlyPerformance
    : undefined;
  const trendData: DashboardTrendPoint[] | undefined = monthlyPerformance?.map(
    ({ label, revenue, kilograms }) => ({
      label,
      values: { revenue, kilograms },
    }),
  );

  return (
    <div className="space-y-6">
      {session && !session.isVerified && (
        <section
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-950 sm:px-6"
        >
          <h2 className="font-bold">
            Your account is waiting for admin verification.
          </h2>
          <p className="mt-1 text-sm leading-6 text-amber-900/80">
            You can create batches after you are verified.
          </p>
          <Link
            href="/dashboard/operator/add-batch"
            className="mt-3 inline-flex text-sm font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-950"
          >
            View verification details
          </Link>
        </section>
      )}

      <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-[0_24px_70px_-45px_rgba(4,60,42,0.65)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-200">
          Operator dashboard
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Welcome, {session?.name || "farmer"}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Keep your harvest listings up to date and follow the orders moving from your farm to local buyers.
        </p>
        <Link
          href="/dashboard/operator/my-batches"
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-lime-300 px-4 text-sm font-bold text-emerald-950 transition hover:bg-lime-200"
        >
          Manage my batches <Leaf size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-label="Operator overview statistics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, key, hint, icon: Icon, tone }) => {
          const value =
            key === "totalRevenue"
              ? formatDashboardMoney(overview[key] ?? 0)
              : key === "totalKgSold"
                ? `${(overview[key] ?? 0).toLocaleString("en-BD")} kg`
                : String(overview[key] ?? 0);

          return (
            <article key={label} className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-500">{label}</p>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950">{value}</p>
                </div>
                <span className={`kh-dashboard-stat-icon flex size-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs text-stone-500">{hint}</p>
            </article>
          );
        })}
      </section>

      <DashboardTrendChart
        ariaLabel="Operator monthly performance"
        eyebrow="Operator analytics"
        title="Monthly sales trend"
        description="Track confirmed revenue and quantity sold across your batches."
        data={trendData}
        metrics={[
          {
            key: "revenue",
            label: "Revenue",
            formatValue: formatDashboardMoney,
            colors: ["#3d8bff", "#1ecb6b"],
          },
          {
            key: "kilograms",
            label: "Kg sold",
            formatValue: (value) =>
              `${value.toLocaleString("en-BD", { maximumFractionDigits: 1 })} kg`,
            colors: ["#f59e0b", "#1ecb6b"],
          },
        ]}
        periodLabel="Last 12 months"
        unavailableMessage="Monthly sales history is not available yet."
        emptyMessage="No confirmed sales were recorded in the last 12 months."
      />

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-semibold text-emerald-700">Harvest performance</p>
            <h3 className="mt-1 text-xl font-extrabold text-emerald-950">
              {hasBatchBreakdown
                ? chartMetric === "revenue"
                  ? "Revenue by batch"
                  : "Quantity sold by batch"
                : chartMetric === "revenue"
                  ? "Revenue summary"
                  : "Sales quantity summary"}
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              {hasBatchBreakdown
                ? "Compare results across your top six selling batches."
                : "Your overall total is available; batch-by-batch comparisons will appear when the breakdown is provided."}
            </p>
          </div>
          <DashboardChartControls
            label="Operator chart metric"
            value={chartMetric}
            options={[
              { value: "revenue", label: "Revenue" },
              { value: "kilograms", label: "Kg sold" },
            ]}
            onChange={(value) => {
              if (value === "revenue" || value === "kilograms") setChartMetric(value);
            }}
          />
        </div>
        {hasBatchBreakdown ? (
          <DashboardBarChart
            data={chartData}
            formatValue={formatChartValue}
            barColor="#0d9488"
            emptyMessage={
              chartMetric === "revenue"
                ? "Revenue from your harvest orders will appear here."
                : "Quantity sold will appear here after buyers complete purchases."
            }
          />
        ) : hasAggregateData ? (
          <div
            aria-live="polite"
            className="mt-6 flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-sm">
                {chartMetric === "revenue" ? (
                  <Wallet size={22} aria-hidden="true" />
                ) : (
                  <PackagePlus size={22} aria-hidden="true" />
                )}
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-600">Across all batches</p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-emerald-950">
                  {formatChartValue(aggregateValue)}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-6 text-stone-600">
              Individual batch performance will appear here when batch-level data is available.
            </p>
          </div>
        ) : (
          <p className="mt-6 rounded-xl bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
            {chartMetric === "revenue"
              ? "Revenue from your harvest orders will appear here."
              : "Quantity sold will appear here after buyers complete purchases."}
          </p>
        )}
      </section>
    </div>
  );
}
