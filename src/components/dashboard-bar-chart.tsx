export type DashboardChartPoint = {
  label: string;
  value: number;
};

export function DashboardChartControls({
  label,
  value,
  options,
  onChange,
  disabledValues = [],
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  disabledValues?: string[];
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-stone-100 p-1 dark:bg-[#1e334b]"
    >
      {options.map((option) => {
        const disabled = disabledValues.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`min-h-8 rounded-lg px-3 text-xs font-bold transition ${
              value === option.value
                ? "bg-emerald-800 text-white shadow-sm"
                : "text-stone-600 hover:bg-white dark:text-[#b8c9dd] dark:hover:bg-[#29435f]"
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function DashboardBarChart({
  data,
  formatValue,
  barColor = "#059669",
  emptyMessage,
}: {
  data: DashboardChartPoint[];
  formatValue: (value: number) => string;
  barColor?: string;
  emptyMessage: string;
}) {
  const maxValue = Math.max(...data.map((point) => point.value), 1);
  const chartHeight = 62 + data.length * 42;
  const plotLeft = 180;
  const plotWidth = 430;
  const accessibleSummary = data
    .map(({ label, value }) => `${label}: ${formatValue(value)}`)
    .join("; ");

  if (data.length === 0 || data.every((point) => point.value <= 0)) {
    return (
      <p className="mt-6 rounded-xl bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="mt-6 overflow-x-auto">
      <svg
        role="img"
        aria-label={accessibleSummary}
        viewBox={`0 0 760 ${chartHeight}`}
        className="h-auto min-w-[620px] w-full"
      >
        <title>{accessibleSummary}</title>
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const x = plotLeft + plotWidth * fraction;
          return (
            <g key={fraction}>
              <line
                x1={x}
                y1="38"
                x2={x}
                y2={chartHeight - 12}
                className="stroke-[#dce5e2] dark:stroke-[#355372]"
                strokeDasharray={fraction === 0 ? undefined : "3 5"}
              />
              <text
                x={x}
                y="26"
                textAnchor={fraction === 0 ? "start" : fraction === 1 ? "end" : "middle"}
                className="fill-stone-500 text-[11px] dark:fill-[#b8c9dd]"
              >
                {formatValue(maxValue * fraction)}
              </text>
            </g>
          );
        })}
        {data.map(({ label, value }, index) => {
          const y = 48 + index * 42;
          const width = Math.max((Math.max(value, 0) / maxValue) * plotWidth, value > 0 ? 2 : 0);
          const displayLabel = label.length > 20 ? `${label.slice(0, 19)}…` : label;
          return (
            <g key={`${label}-${index}`}>
              <title>{`${label}: ${formatValue(value)}`}</title>
              <text
                x="0"
                y={y + 15}
                className="fill-stone-700 text-xs font-medium dark:fill-[#b8c9dd]"
              >
                {displayLabel}
              </text>
              <rect
                x={plotLeft}
                y={y}
                width={plotWidth}
                height="20"
                rx="8"
                className="fill-[#eef3f1] dark:fill-[#1e334b]"
              />
              <rect
                x={plotLeft}
                y={y}
                width={width}
                height="20"
                rx="8"
                fill={barColor}
              />
              <text x="630" y={y + 15} className="fill-stone-800 text-xs font-bold dark:fill-[#edf4ff]">
                {formatValue(value)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
