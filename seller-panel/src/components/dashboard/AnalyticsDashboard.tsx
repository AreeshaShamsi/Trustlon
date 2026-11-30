'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import Link from 'next/link';
import { Download, List, Table2, TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '@/components/shell/PageHeader';
import { accountStorageKey, completedAccountCount } from '@/lib/account';
import {
  channels,
  formatAxisMoney,
  formatMoney,
  formatNumber,
  gmvTimeSeries,
  kpiData,
  ordersByChannel,
  orderStatusData,
  partnerData,
  settlementData,
  slaData,
  skuData,
  stateData,
  type Channel,
} from '@/lib/mock';

type Range = '7 days' | '30 days' | '90 days' | '12 months';
type Filter = 'All' | Channel;
type GmvRow = { date: string } & Record<Channel, number>;
const Tooltip = RechartsTooltip as unknown as ComponentType<Record<string, unknown>>;
const chartColors: Record<Channel, string> = {
  B2C: 'var(--color-chart-b2c)',
  Dealer: 'var(--color-chart-dealer)',
  Franchise: 'var(--color-chart-franchise)',
  B2B: 'var(--color-chart-b2b)',
  Affiliate: 'var(--color-chart-affiliate)',
};
const ranges: Range[] = ['7 days', '30 days', '90 days', '12 months'];

function exportCsv(name: string, rows: Record<string, unknown>[]) {
  const keys = Object.keys(rows[0] ?? {});
  const csv = [
    keys.join(','),
    ...rows.map((row) => keys.map((key) => JSON.stringify(row[key] ?? '')).join(',')),
  ].join('\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
  link.download = `${name}.csv`;
  link.click();
}
function EmptyChart() {
  return (
    <div className="grid h-64 place-items-center rounded-xl bg-bg text-center text-sm text-muted">
      No data for this filter.
    </div>
  );
}
function ChartTable({ rows }: { rows: Record<string, unknown>[] }) {
  return (
    <div className="max-h-72 overflow-auto rounded-xl border border-border">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="sticky top-0 bg-bg text-xs text-muted">
          <tr>
            {Object.keys(rows[0] ?? {}).map((key) => (
              <th key={key} className="px-3 py-2 font-semibold">
                {key}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-border">
              {Object.keys(rows[0] ?? {}).map((key) => (
                <td key={key} className="px-3 py-2 text-text">
                  {String(row[key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ChartCard({
  title,
  subtitle,
  rows,
  ariaLabel,
  children,
}: {
  title: string;
  subtitle: string;
  rows: Record<string, unknown>[];
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const [table, setTable] = useState(false);
  return (
    <section className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold text-panel-deep">{title}</h2>
          <p className="mt-1 text-xs text-muted">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTable((value) => !value)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-primary-soft hover:text-primary"
            aria-pressed={table}
          >
            {table ? <List size={14} /> : <Table2 size={14} />}{' '}
            {table ? 'View chart' : 'View table'}
          </button>
          <button
            type="button"
            onClick={() => exportCsv(title.toLowerCase().replaceAll(' ', '-'), rows)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-primary-soft hover:text-primary"
          >
            <Download size={14} /> CSV
          </button>
        </div>
      </div>
      <div role={table ? undefined : 'img'} aria-label={table ? undefined : ariaLabel} className="mt-5 min-w-0">
        {rows.length === 0 ? <EmptyChart /> : table ? <ChartTable rows={rows} /> : children}
      </div>
    </section>
  );
}
function ChartSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-xl bg-primary-soft" aria-label="Loading chart" />
  );
}
function KpiCard({ item }: { item: (typeof kpiData)[number] }) {
  const positive = item.previous >= 0;
  const value =
    item.kind === 'money'
      ? formatMoney(item.value)
      : item.kind === 'percent'
        ? `${item.value}%`
        : formatNumber(item.value);
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card">
      <p className="text-sm font-semibold text-muted">{item.label}</p>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="font-heading text-2xl font-semibold text-panel-deep">{value}</p>
        <span
          className={`inline-flex items-center gap-1 rounded-pill px-2 py-1 text-xs font-semibold ${positive ? 'bg-success-soft text-success' : 'bg-error-soft text-error'}`}
        >
          {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {Math.abs(item.previous)}%
        </span>
      </div>
      <svg
        viewBox="0 0 80 20"
        className={`mt-4 h-7 w-full ${positive ? 'text-success' : 'text-error'}`}
        aria-hidden="true"
      >
        <polyline
          points={
            positive
              ? '1,17 13,14 25,15 37,9 49,11 61,4 79,6'
              : '1,5 13,7 25,5 37,11 49,9 61,15 79,13'
          }
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </article>
  );
}

export function AnalyticsDashboard() {
  const [range, setRange] = useState<Range>('30 days');
  const [filter, setFilter] = useState<Filter>('All');
  const [loading, setLoading] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 400);
    const raw = localStorage.getItem(accountStorageKey);
    if (raw) {
      try {
        setCompleted(JSON.parse(raw) as string[]);
      } catch {
        setCompleted([]);
      }
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    return () => window.clearTimeout(timer);
  }, []);
  const factor =
    range === '7 days' ? 0.72 : range === '90 days' ? 1.18 : range === '12 months' ? 1.42 : 1;
  const series = useMemo<GmvRow[]>(
    () =>
      gmvTimeSeries.map((row) => ({
        date: row.date,
        ...Object.fromEntries(
          channels.map((channel) => [
            channel,
            filter === 'All' || filter === channel
              ? Math.round(Number((row as unknown as Record<string, number>)[channel]) * factor)
              : 0,
          ]),
        ),
      })) as GmvRow[],
    [factor, filter],
  );
  const channelTotals = useMemo(
    () =>
      channels
        .map((channel) => ({
          name: channel,
          value: series.reduce((sum, row) => sum + Number(row[channel]), 0),
        }))
        .filter((row) => filter === 'All' || row.name === filter),
    [filter, series],
  );
  const partnerRows = useMemo(
    () =>
      partnerData
        .filter((row) => filter === 'All' || row.channel === filter)
        .map((row) => ({ ...row, value: Math.round(row.value * factor) })),
    [factor, filter],
  );
  const filteredOrders = ordersByChannel.filter((row) => filter === 'All' || row.name === filter).map((row) => ({ ...row, value: Math.round(row.value * factor) }));
  const statusRows = orderStatusData.map((row) => ({
    name: row.name,
    ...Object.fromEntries(
      channels.map((channel) => [
        channel,
        filter === 'All' || filter === channel ? Math.round(Number(row[channel]) * factor) : 0,
      ]),
    ),
  }));
  const visibleStates = stateData.map((row) => ({
    ...row,
    value: Math.round(row.value * factor * (filter === 'All' ? 1 : 0.82)),
  }));
  const visibleSkus = skuData.map((row) => ({
    ...row,
    value: Math.round(row.value * factor * (filter === 'All' ? 1 : 0.82)),
  }));
  const visibleSla = slaData.map((row) => ({
    ...row,
    onTime: Math.max(
      85,
      Math.min(100, row.onTime + (filter === 'All' ? 0 : filter === 'B2C' ? 1 : -1)),
    ),
  }));
  const visibleSettlements = settlementData.map((row) => ({
    ...row,
    Settled: Math.round(row.Settled * factor),
    Pending: Math.round(row.Pending * factor),
  }));
  const visibleKpis = kpiData.map((item) => ({
    ...item,
    value:
      item.kind === 'percent'
        ? Number((item.value + (filter === 'All' ? 0 : filter === 'B2C' ? 0.8 : -0.5)).toFixed(1))
        : Math.round(item.value * factor * (filter === 'All' ? 1 : 0.82)),
  }));
  const setupCount = completedAccountCount(completed);
  const showBanner = setupCount < 6;
  return (
    <>
      <PageHeader pathname="/dashboard" />
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm text-muted">Updated just now</p>
          <div className="mt-3 flex flex-wrap gap-1 rounded-xl border border-border bg-surface p-1">
            <span className="sr-only">Date range</span>
            {ranges.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => {
                  setLoading(true);
                  setRange(item);
                  window.setTimeout(() => setLoading(false), 400);
                }}
                className={`min-h-10 rounded-lg px-3 text-xs font-semibold ${range === item ? 'bg-primary text-on-primary' : 'text-muted hover:bg-primary-soft hover:text-primary'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-muted">
          Channel
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-text"
          >
            <option>All</option>
            {channels.map((channel) => (
              <option key={channel}>{channel}</option>
            ))}
          </select>
        </label>
      </div>
      {showBanner && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning bg-warning-soft px-4 py-3 text-sm">
          <span className="font-semibold text-text">
            Finish setting up your account. {setupCount} of 6 steps complete.
          </span>
          <Link
            href="/dashboard/account"
            className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-on-primary"
          >
            Continue setup
          </Link>
        </div>
      )}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {visibleKpis.map((item) => (
          <KpiCard key={item.key} item={item} />
        ))}
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        {loading ? (
          <ChartSkeleton />
        ) : (
          <ChartCard
            title="GMV over time"
            subtitle="Stacked by channel"
            rows={series}
            ariaLabel="Stacked area chart showing GMV over time by selling channel"
          >
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={series}>
                <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                <YAxis
                  tickFormatter={formatAxisMoney}
                  tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  width={58}
                />
                <Tooltip formatter={(value: number, name: string) => [formatMoney(value), name]} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                {channels.map((channel) => (
                  <Area
                    key={channel}
                    type="monotone"
                    dataKey={channel}
                    stackId="gmv"
                    stroke={chartColors[channel]}
                    fill={chartColors[channel]}
                    fillOpacity={0.72}
                    isAnimationActive={!reducedMotion}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
        {loading ? (
          <ChartSkeleton />
        ) : (
          <ChartCard
            title="GMV share by channel"
            subtitle="Contribution in selected period"
            rows={channelTotals}
            ariaLabel="Donut chart showing GMV share by channel"
          >
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={channelTotals}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={94}
                  paddingAngle={2}
                  isAnimationActive={!reducedMotion}
                >
                  {channelTotals.map((entry) => (
                    <Cell key={entry.name} fill={chartColors[entry.name as Channel]} />
                  ))}
                </Pie>
                <text x="50%" y="47%" textAnchor="middle" dominantBaseline="middle" fill="var(--color-chart-axis)" fontSize="11">Total GMV</text>
                <text x="50%" y="57%" textAnchor="middle" dominantBaseline="middle" fill="var(--color-text)" fontSize="15" fontWeight="600">{formatMoney(channelTotals.reduce((sum, item) => sum + item.value, 0))}</text>
                <Tooltip formatter={(value: number) => formatMoney(value)} />
                <Legend
                  formatter={(value) => {
                    const row = channelTotals.find((item) => item.name === value);
                    const total = channelTotals.reduce((sum, item) => sum + item.value, 0);
                    return `${value} · ${formatMoney(row?.value ?? 0)} · ${total ? Math.round(((row?.value ?? 0) / total) * 100) : 0}%`;
                  }}
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {loading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <ChartCard
              title="Orders by channel"
              subtitle="Order volume in selected period"
              rows={filteredOrders}
              ariaLabel="Horizontal bar chart showing orders by channel"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={filteredOrders} layout="vertical" margin={{ left: 4, right: 12 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                    width={70}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    name="Orders"
                    fill="var(--color-chart-b2c)"
                    radius={[0, 5, 5, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Top 5 partners by GMV"
              subtitle="Dealer, franchise, B2B and affiliate partners"
              rows={partnerRows}
              ariaLabel="Horizontal bar chart showing top partners by GMV"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={partnerRows} layout="vertical" margin={{ left: 4, right: 12 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={formatAxisMoney}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={108}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 10 }}
                  />
                  <Tooltip formatter={(value: number) => formatMoney(value)} />
                  <Bar
                    dataKey="value"
                    name="GMV"
                    fill="var(--color-chart-b2b)"
                    radius={[0, 5, 5, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Top 5 SKUs by revenue"
              subtitle="Best-performing catalog items"
              rows={visibleSkus}
              ariaLabel="Bar chart showing top SKUs by revenue"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={visibleSkus} margin={{ left: 0, right: 8 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-18}
                    textAnchor="end"
                    height={60}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 10 }}
                  />
                  <YAxis
                    tickFormatter={formatAxisMoney}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                    width={54}
                  />
                  <Tooltip formatter={(value: number) => formatMoney(value)} />
                  <Bar
                    dataKey="value"
                    name="Revenue"
                    fill="var(--color-chart-franchise)"
                    radius={[5, 5, 0, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Order status breakdown"
              subtitle="Placed through returned"
              rows={statusRows}
              ariaLabel="Stacked bar chart showing order status breakdown"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={statusRows}>
                  <CartesianGrid stroke="var(--color-chart-grid)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  {channels.map((channel) => (
                    <Bar
                      key={channel}
                      dataKey={channel}
                      stackId="status"
                      fill={chartColors[channel]}
                      isAnimationActive={!reducedMotion}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Fulfilment SLA"
              subtitle="On-time percentage with 95% target"
              rows={visibleSla}
              ariaLabel="Line chart showing fulfilment on-time percentage and a 95 percent target"
            >
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={visibleSla}>
                  <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                  <YAxis
                    domain={[85, 100]}
                    tickFormatter={(value) => `${value}%`}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  />
                  <Tooltip formatter={(value: number) => `${value}%`} />
                  <Line
                    type="monotone"
                    dataKey="onTime"
                    name="On time"
                    stroke="var(--color-chart-b2c)"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={!reducedMotion}
                  />
                  <Line
                    dataKey={() => 95}
                    name="Target"
                    stroke="var(--color-chart-axis)"
                    strokeDasharray="5 5"
                    dot={false}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Settlements"
              subtitle="Settled versus pending by week"
              rows={visibleSettlements}
              ariaLabel="Grouped bar chart showing settled and pending settlements"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={visibleSettlements}>
                  <CartesianGrid stroke="var(--color-chart-grid)" vertical={false} />
                  <XAxis dataKey="week" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} />
                  <YAxis
                    tickFormatter={formatAxisMoney}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                    width={54}
                  />
                  <Tooltip formatter={(value: number) => formatMoney(value)} />
                  <Legend />
                  <Bar
                    dataKey="Settled"
                    fill="var(--color-chart-b2b)"
                    radius={[5, 5, 0, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                  <Bar
                    dataKey="Pending"
                    fill="var(--color-chart-franchise)"
                    radius={[5, 5, 0, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard
              title="Top states by GMV"
              subtitle="Where demand is concentrated"
              rows={visibleStates}
              ariaLabel="Horizontal bar chart showing top Indian states by GMV"
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={visibleStates} layout="vertical" margin={{ left: 4, right: 12 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={formatAxisMoney}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={82}
                    tick={{ fill: 'var(--color-chart-axis)', fontSize: 10 }}
                  />
                  <Tooltip formatter={(value: number) => formatMoney(value)} />
                  <Bar
                    dataKey="value"
                    fill="var(--color-chart-affiliate)"
                    radius={[0, 5, 5, 0]}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        )}
      </div>
    </>
  );
}
