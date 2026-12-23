"use client";

import {
  Activity,
  ClipboardList,
  Leaf,
  LoaderCircle,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchDashboardData, formatDashboardMoney, type DashboardOverview } from "@/lib/dashboard-api";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import {
  DashboardTrendChart,
  type DashboardTrendPoint,
} from "@/components/dashboard-trend-chart";

type OverviewResponse = {
  role: "user";
  overview: DashboardOverview;
};

type StatCard = {
  label: string;
  value: string;
  hint: string;
  icon: typeof ClipboardList;
  tone: string;
};

function getCards(data: DashboardOverview): StatCard[] {
  return [
    {
      label: "Total Orders",
      value: String(data.totalOrders ?? 0),
      hint: "All your pre-orders",
      icon: ClipboardList,
      tone: "bg-sky-50 text-sky-800 kh-dashboard-stat-icon--sky",
    },
    {
      label: "Active Orders",
      value: String(data.activeOrders ?? 0),
      hint: "Confirmed or dispatched",
      icon: Activity,
      tone: "bg-emerald-50 text-emerald-800 kh-dashboard-stat-icon--emerald",
    },
    {
      label: "Total Kg Purchased",
      value: `${(data.totalKgPurchased ?? 0).toLocaleString("en-BD")} kg`,
      hint: "Successfully paid orders",
      icon: Leaf,
      tone: "bg-lime-50 text-lime-900 kh-dashboard-stat-icon--lime",
    },
    {
      label: "Total Spent",
      value: formatDashboardMoney(data.totalSpent ?? 0),
      hint: "Payments confirmed",
      icon: Wallet,
      tone: "bg-amber-50 text-amber-800 kh-dashboard-stat-icon--amber",
    },
  ];
}

export function DashboardOverview() {
  const sessionReady = useDashboardSessionReady();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<OverviewResponse>("/overview", controller.signal)
      .then((result) => {
        if (result.role !== "user") {
          throw new Error("Your account role changed. Refresh and sign in again.");
        }
        setOverview(result.overview);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Dashboard data could not be loaded.");
        }
      });

    return () => controller.abort();
  }, [sessionReady]);

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">
        {error}
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
    );
  }

  const cards = getCards(overview);
  const trendData: DashboardTrendPoint[] | undefined = Array.isArray(
    overview.monthlySpend,
  )
    ? overview.monthlySpend.map((point) => ({
        label: point.label,
        values: {
          spend: point.value,
          orders: point.orders,
          kilograms: point.kilograms,
        },
      }))
    : undefined;

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-[0_24px_70px_-45px_rgba(4,60,42,0.65)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-200">
          KrishiHaat dashboard
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Your harvest journey
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Track your pre-orders, payments and the harvests on their way to you.
        </p>
        <Link
          href="/batches"
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-lime-300 px-4 text-sm font-bold text-emerald-950 transition hover:bg-lime-200"
        >
          Browse harvests <Leaf size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-label="Dashboard overview statistics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, tone }) => (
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
        ))}
      </section>

      <DashboardTrendChart
        ariaLabel="Buyer purchase trends"
        eyebrow="Purchase activity"
        title="Your monthly purchase trend"
        description="Follow your confirmed spending, orders, and quantities."
        data={trendData}
        metrics={[
          {
            key: "spend",
            label: "Spend",
            formatValue: formatDashboardMoney,
            colors: ["#3d8bff", "#0ea5e9"],
          },
          {
            key: "orders",
            label: "Paid orders",
            formatValue: (value) => value.toLocaleString("en-BD"),
            colors: ["#8b5cf6", "#3b82f6"],
          },
          {
            key: "kilograms",
            label: "Quantity",
            formatValue: (value) =>
              `${value.toLocaleString("en-BD", { maximumFractionDigits: 1 })} kg`,
            colors: ["#f59e0b", "#84cc16"],
          },
        ]}
        periodLabel="Last 6 months"
        unavailableMessage="Your monthly purchase history is not available yet."
        emptyMessage="No confirmed purchases were recorded in the last six months."
      />
    </div>
  );
}
