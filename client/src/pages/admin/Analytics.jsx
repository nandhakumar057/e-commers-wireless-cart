import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { fetchAnalytics } from '../../store/slices/adminSlice.js';
import { formatINR, ORDER_STATUS_META } from '../../utils/helpers.js';
import { PageLoader } from '../../components/Loader.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

const periods = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

export default function AdminAnalytics() {
  const dispatch = useDispatch();
  const analytics = useSelector((s) => s.admin.analytics);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    dispatch(fetchAnalytics(period));
  }, [dispatch, period]);

  const salesData = useMemo(() => {
    if (!analytics) return null;
    return {
      labels: analytics.salesOverTime.map((d) => d._id),
      datasets: [
        {
          label: 'Revenue',
          data: analytics.salesOverTime.map((d) => d.revenue),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.12)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Orders',
          data: analytics.salesOverTime.map((d) => d.orders),
          borderColor: '#a855f7',
          backgroundColor: 'rgba(168,85,247,0.08)',
          fill: false,
          tension: 0.4,
        },
      ],
    };
  }, [analytics]);

  const statusData = useMemo(() => {
    if (!analytics) return null;
    const labels = Object.keys(analytics.statusCounts);
    return {
      labels: labels.map((l) => ORDER_STATUS_META[l]?.label || l),
      datasets: [
        {
          label: 'Orders',
          data: labels.map((l) => analytics.statusCounts[l]),
          backgroundColor: labels.map((l) => ORDER_STATUS_META[l]?.dot || '#94a3b8'),
        },
      ],
    };
  }, [analytics]);

  if (!analytics) return <PageLoader label="Loading analytics…" />;

  const totalRevenue = analytics.salesOverTime.reduce((a, d) => a + d.revenue, 0);
  const totalOrders = analytics.salesOverTime.reduce((a, d) => a + d.orders, 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Performance over the selected period</p>
        </div>
        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {periods.map((p) => (
            <button
              key={p.days}
              onClick={() => setPeriod(p.days)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${period === p.days ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Revenue', value: formatINR(totalRevenue) },
          { label: 'Orders', value: totalOrders },
          { label: 'Avg. order value', value: formatINR(totalOrders ? Math.round(totalRevenue / totalOrders) : 0) },
          { label: 'Top category', value: analytics.categorySales[0]?._id || '—' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{k.label}</p>
            <p className="mt-1.5 truncate font-display text-xl font-extrabold text-slate-900 dark:text-white">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Sales & orders over time</h3>
          <div className="mt-4 h-72">
            {salesData?.labels.length ? (
              <Line data={salesData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { ticks: { callback: (v) => '₹' + Number(v).toLocaleString('en-IN') } } } }} />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No data for this period</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Orders by status</h3>
          <div className="mt-4 h-72">
            {statusData?.labels.length ? (
              <Bar data={statusData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No data yet</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Category revenue</h3>
          <div className="mt-4 h-72">
            {analytics.categorySales.length ? (
              <Doughnut
                data={{
                  labels: analytics.categorySales.map((c) => c._id),
                  datasets: [{ data: analytics.categorySales.map((c) => c.revenue), backgroundColor: ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#ef4444', '#8b5cf6'], borderWidth: 0 }],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
              />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No data yet</p>
            )}
          </div>
        </div>

        {/* Top products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Top products</h3>
          <div className="mt-4 space-y-3">
            {analytics.topProducts.length === 0 && <p className="text-sm text-slate-400">No sales yet</p>}
            {analytics.topProducts.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500/15 to-accent-500/15 text-xs font-extrabold text-brand-600 dark:text-brand-400">#{i + 1}</span>
                <img src={p.images?.[0]} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.soldCount} sold</p>
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{formatINR(p.soldCount * p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
