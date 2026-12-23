/* From Uiverse.io by code-town3 - https://uiverse.io/code-town3/rare-cat-65
 * MIT License, Copyright (c) code-town3 (Lielisks)
 */

"use client";

import { useId, useState } from "react";
import { DashboardChartControls } from "@/components/dashboard-bar-chart";

export type DashboardTrendPoint = {
  label: string;
  values: Record<string, number | undefined>;
};

export type DashboardTrendMetric = {
  key: string;
  label: string;
  formatValue: (value: number) => string;
  colors: [string, string];
};

export function DashboardTrendChart({
  ariaLabel,
  eyebrow,
  title,
  description,
  data,
  metrics,
  periodLabel,
  unavailableMessage,
  emptyMessage,
}: {
  ariaLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  data?: DashboardTrendPoint[];
  metrics: DashboardTrendMetric[];
  periodLabel: string;
  unavailableMessage: string;
  emptyMessage: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const [selectedMetricKey, setSelectedMetricKey] = useState(
    metrics[0]?.key ?? "",
  );
  const hasHistory = Array.isArray(data);
  const points = hasHistory
    ? data.filter(
        (point) =>
          typeof point.label === "string" &&
          typeof point.values === "object" &&
          point.values !== null,
      )
    : [];
  const availableMetrics = metrics.filter(
    (metric) =>
      points.length > 0 &&
      points.every((point) => Number.isFinite(point.values[metric.key])),
  );
  const activeMetric =
    availableMetrics.find((metric) => metric.key === selectedMetricKey) ??
    availableMetrics[0];
  const values = activeMetric
    ? points.map((point) => point.values[activeMetric.key] ?? 0)
    : [];
  const maxValue = Math.max(...values, 1);
  const total = values.reduce((sum, value) => sum + value, 0);
  const chartWidth = 760;
  const chartHeight = 276;
  const plotLeft = 76;
  const plotRight = 24;
  const plotTop = 24;
  const plotBottom = 218;
  const plotWidth = chartWidth - plotLeft - plotRight;
  const plotHeight = plotBottom - plotTop;
  const chartPoints = activeMetric
    ? points.map((point, index) => {
        const value = point.values[activeMetric.key] ?? 0;
        const x =
          plotLeft +
          (points.length === 1
            ? plotWidth / 2
            : (index * plotWidth) / (points.length - 1));
        const y = plotBottom - (Math.max(value, 0) / maxValue) * plotHeight;
        return { label: point.label, value, x, y };
      })
    : [];
  const linePath = chartPoints
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1]?.x} ${plotBottom} L ${chartPoints[0]?.x} ${plotBottom} Z`
      : "";
  const accessibleSummary = chartPoints
    .map(({ label, value }) => `${label}: ${activeMetric?.formatValue(value)}`)
    .join("; ");
  const hasValues = values.some((value) => value > 0);

  return (
    <section
      aria-label={ariaLabel}
      className="overflow-hidden rounded-[26px] border border-stone-200 bg-white p-5 shadow-sm dark:border-[#2d4a67] dark:bg-[#10243a] sm:p-6"
    >
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-xl font-extrabold tracking-tight text-emerald-950 dark:text-[#edf4ff]">
            {title}
          </h3>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#b8c9dd]">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start">
          {activeMetric && (
            <div className="rounded-2xl bg-emerald-50 px-4 py-2.5 dark:bg-[#193a46]">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-200">
                {periodLabel}
              </p>
              <p className="text-lg font-extrabold text-emerald-950 dark:text-[#edf4ff]">
                {activeMetric.formatValue(total)}
              </p>
            </div>
          )}
          {availableMetrics.length > 1 && (
            <DashboardChartControls
              label={`${ariaLabel} metric`}
              value={activeMetric?.key ?? selectedMetricKey}
              options={availableMetrics.map(({ key, label }) => ({
                value: key,
                label,
              }))}
              onChange={setSelectedMetricKey}
            />
          )}
        </div>
      </header>

      {!activeMetric || !hasValues ? (
        <p
          role="status"
          className="mt-6 rounded-2xl bg-stone-50 px-4 py-10 text-center text-sm text-stone-500 dark:bg-[#142b43] dark:text-[#b8c9dd]"
        >
          {!hasHistory || (points.length > 0 && !activeMetric)
            ? unavailableMessage
            : emptyMessage}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <svg
            role="img"
            aria-label={accessibleSummary}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="block h-auto min-w-[620px] w-full"
          >
            <title>{accessibleSummary}</title>
            <defs>
              <linearGradient
                id={`${gradientId}-line`}
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >
                <stop offset="0%" stopColor={activeMetric.colors[0]} />
                <stop offset="100%" stopColor={activeMetric.colors[1]} />
              </linearGradient>
              <linearGradient
                id={`${gradientId}-area`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={activeMetric.colors[0]}
                  stopOpacity="0.22"
                />
                <stop
                  offset="100%"
                  stopColor={activeMetric.colors[1]}
                  stopOpacity="0.01"
                />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
              const y = plotBottom - fraction * plotHeight;
              return (
                <g key={fraction}>
                  <line
                    x1={plotLeft}
                    y1={y}
                    x2={chartWidth - plotRight}
                    y2={y}
                    className="stroke-stone-200 dark:stroke-[#355372]"
                    strokeDasharray={fraction === 0 ? undefined : "4 6"}
                  />
                  <text
                    x="0"
                    y={y + 4}
                    className="fill-stone-500 text-[11px] dark:fill-[#b8c9dd]"
                  >
                    {activeMetric.formatValue(maxValue * fraction)}
                  </text>
                </g>
              );
            })}

            {areaPath && (
              <path d={areaPath} fill={`url(#${gradientId}-area)`} />
            )}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={`url(#${gradientId}-line)`}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3.5"
              />
            )}

            {chartPoints.map(({ label, value, x, y }) => {
              const formattedValue = activeMetric.formatValue(value);
              const tooltipText = `${label}: ${formattedValue}`;
              const tooltipWidth = Math.max(96, tooltipText.length * 6.5 + 20);
              const tooltipX = Math.min(
                Math.max(x - tooltipWidth / 2, 4),
                chartWidth - plotRight - tooltipWidth,
              );
              const tooltipY = y < plotTop + 40 ? y + 12 : y - 40;
              return (
                <g
                  key={label}
                  className="group outline-none"
                  tabIndex={0}
                  role="img"
                  aria-label={tooltipText}
                >
                  <title>{tooltipText}</title>
                  <circle
                    cx={x}
                    cy={y}
                    r="5"
                    className="fill-white stroke-emerald-600 dark:fill-[#10243a] dark:stroke-emerald-300"
                    strokeWidth="3"
                  />
                  <g className="pointer-events-none opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                    <rect
                      x={tooltipX}
                      y={tooltipY}
                      width={tooltipWidth}
                      height="28"
                      rx="8"
                      className="fill-slate-900 dark:fill-[#edf4ff]"
                    />
                    <text
                      x={tooltipX + tooltipWidth / 2}
                      y={tooltipY + 18}
                      textAnchor="middle"
                      className="fill-white text-[11px] font-semibold dark:fill-slate-900"
                    >
                      {tooltipText}
                    </text>
                  </g>
                </g>
              );
            })}

            {chartPoints.map(({ label, x }) => (
              <text
                key={`${label}-axis`}
                x={x}
                y="252"
                textAnchor="middle"
                className="fill-stone-500 text-[11px] font-medium dark:fill-[#b8c9dd]"
              >
                {label}
              </text>
            ))}
          </svg>
        </div>
      )}
    </section>
  );
}
