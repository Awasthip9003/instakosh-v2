import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COPY, type Language } from '../i18n/copy';
import {
  getDailyAnalyticsSeries,
  subscribeAnalyticsUpdates,
  type DailyAnalyticsPoint,
} from '../services/analytics';

interface DeveloperAnalyticsChartProps {
  lang: Language;
  active: boolean;
}

interface TooltipPayloadEntry {
  dataKey?: string;
  value?: number;
  payload?: DailyAnalyticsPoint;
}

interface AnalyticsTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  downloadsLabel: string;
  successLabel: string;
}

function formatCompactDownloads(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(value);
}

function AnalyticsTooltip({
  active,
  payload,
  downloadsLabel,
  successLabel,
}: AnalyticsTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 px-3 py-2.5 shadow-lg text-xs space-y-1.5">
      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{point.fullDate}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-zinc-600 dark:text-zinc-400">{downloadsLabel}</span>
        <span className="font-mono font-semibold text-[#E11D48] dark:text-rose-400 tabular-nums">
          {new Intl.NumberFormat('en-US').format(point.downloads)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-zinc-600 dark:text-zinc-400">{successLabel}</span>
        <span className="font-mono font-semibold text-[#0D9488] dark:text-teal-400 tabular-nums">
          {point.successRate.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export function DeveloperAnalyticsChart({ lang, active }: DeveloperAnalyticsChartProps) {
  const t = COPY[lang].developerAnalytics;
  const [range, setRange] = useState<7 | 14>(7);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (active) {
      setRevision((prev) => prev + 1);
    }
  }, [active]);

  useEffect(() => {
    return subscribeAnalyticsUpdates(() => {
      setRevision((prev) => prev + 1);
    });
  }, []);

  const data = useMemo(
    () => getDailyAnalyticsSeries(range, lang),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [range, lang, revision]
  );

  const summary = useMemo(() => {
    const totalDownloads = data.reduce((sum, item) => sum + item.downloads, 0);
    const avgSuccess =
      data.length > 0
        ? data.reduce((sum, item) => sum + item.successRate, 0) / data.length
        : 98.0;
    const todayDownloads = data[data.length - 1]?.downloads ?? 0;
    const minRate = data.reduce(
      (min, item) => Math.min(min, item.successRate),
      100
    );
    const rateDomainMin = Math.max(0, Math.floor(Math.min(90, minRate - 3)));
    return {
      totalDownloads,
      avgSuccess,
      todayDownloads,
      rateDomainMin,
    };
  }, [data]);

  const compactFmt = new Intl.NumberFormat('en-US');

  return (
    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3.5">
      {/* Header + Range Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <BarChart3 className="w-4 h-4 text-[#E11D48] dark:text-rose-400 shrink-0" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {t.heading}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label={t.heading}
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70"
        >
          {([7, 14] as const).map((days) => {
            const isSelected = range === days;
            const label = days === 7 ? t.range7d : t.range14d;
            return (
              <button
                key={days}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setRange(days)}
                className={`px-2.5 py-1 min-h-[28px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 text-[#E11D48] dark:text-rose-300 shadow-2xs ring-1 ring-rose-200/80 dark:ring-rose-500/35'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unboxed Tabular Summary Metrics */}
      <div className="grid grid-cols-3 gap-3 py-2.5 border-y border-zinc-200/70 dark:border-zinc-800/80">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {t.totalLabel}
          </p>
          <p className="font-display text-sm sm:text-base font-bold text-[#E11D48] dark:text-rose-400 tabular-nums">
            {compactFmt.format(summary.totalDownloads)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {t.avgSuccessLabel}
          </p>
          <p className="font-display text-sm sm:text-base font-bold text-[#0D9488] dark:text-teal-400 tabular-nums">
            {summary.avgSuccess.toFixed(1)}%
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {t.todayLabel}
          </p>
          <p className="font-display text-sm sm:text-base font-bold text-[#7C3AED] dark:text-violet-400 tabular-nums">
            {compactFmt.format(summary.todayDownloads)}
          </p>
        </div>
      </div>

      {/* Recharts Dual-Axis Composed Chart */}
      <div className="w-full min-w-0 h-[205px] text-zinc-500 dark:text-zinc-400">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 2, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="instakoshDownloadsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E11D48" stopOpacity={0.92} />
                <stop offset="100%" stopColor="#F97316" stopOpacity={0.7} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="currentColor"
              strokeOpacity={0.14}
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: 'currentColor', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval={range === 14 ? 1 : 0}
            />
            <YAxis
              yAxisId="downloads"
              tickFormatter={formatCompactDownloads}
              tick={{ fill: 'currentColor', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <YAxis
              yAxisId="rate"
              orientation="right"
              domain={[summary.rateDomainMin, 100]}
              tickFormatter={(val: number) => `${val}%`}
              tick={{ fill: '#0D9488', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={38}
            />
            <Tooltip
              cursor={{ fill: 'rgba(225, 29, 72, 0.06)' }}
              content={
                <AnalyticsTooltip
                  downloadsLabel={t.downloadsLegend}
                  successLabel={t.successLegend}
                />
              }
            />
            <Bar
              yAxisId="downloads"
              dataKey="downloads"
              fill="url(#instakoshDownloadsGradient)"
              radius={[5, 5, 0, 0]}
              maxBarSize={range === 7 ? 26 : 16}
            />
            <Line
              yAxisId="rate"
              type="monotone"
              dataKey="successRate"
              stroke="#0D9488"
              strokeWidth={2.5}
              dot={{ r: 2.5, fill: '#0D9488', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#0D9488', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Clean Custom Legend */}
      <div className="flex flex-wrap items-center justify-center gap-5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
        <div className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-xs bg-gradient-to-b from-[#E11D48] to-[#F97316]"
          />
          <span>{t.downloadsLegend}</span>
        </div>
        <div className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-3.5 h-0.5 rounded-full bg-[#0D9488]"
          />
          <span>{t.successLegend}</span>
        </div>
      </div>
    </div>
  );
}
