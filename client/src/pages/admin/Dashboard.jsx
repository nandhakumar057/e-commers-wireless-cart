import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  IndianRupee, ShoppingCart, Users, Package, TrendingUp, TrendingDown, ArrowUpRight, AlertTriangle, Clock,
} from 'lucide-react';
import { fetchDashboardStats, fetchAnalytics } from '../../store/slices/adminSlice.js';
import { formatINR, formatDate, ORDER_STATUS_META } from '../../utils/helpers.js';
import { PageLoader } from '../../components/Loader.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const statCards = [
  { key: 'totalRevenue', label: 'Total Revenue', icon: IndianRupee, grad: 'from-emerald-500 to-teal-600' },
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingCart, grad: 'from-brand-500 to-indigo-600' },
  { key: 'totalUsers', label: 'Total Users', icon: Users, grad: 'from-violet-500 to-purple-600' },
  { key: 'totalProducts', label: 'Total Products', icon: Package, grad: 'from-rose-500 to-pink-600' },
];

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { stats, analytics } = useSelector((s) => s.admin);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchAnalytics(30));
  }, [dispatch]);

  const salesChart = useMemo(() => {
    if (!analytics?.salesOverTime?.length) return null;
    const labels = analytics.salesOverTime.map((d) => d._id);
    return {
      labels,
      datasets: [
        {
          label: 'Revenue (₹)',
          data: analytics.salesOverTime.map((d) => d.revenue),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.12)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#6366f1',
        },
      ],
    };
  }, [analytics]);

  const categoryChart = useMemo(() => {
    if (!analytics?.categorySales?.length) return null;
    const palette = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#ef4444', '#8b5cf6'];
    return {
      labels: analytics.categorySales.map((c) => c._id),
      datasets: [
        {
          data: analytics.categorySales.map((c) => c.revenue),
          backgroundColor: palette,
          borderWidth: 0,
        },
      ],
    };
  }, [analytics]);

  if (!stats) return <PageLoader label="Loading dashboard…" />;

  const recentOrders = analytics?.recentOrders || [];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back — here's your store today</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">This month</p>
            <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">{formatINR(stats.monthRevenue)}</p>
          </div>
          <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${stats.monthGrowth >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'}`}>
            {stats.monthGrowth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(stats.monthGrowth)}%
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((c, i) => (
          <div key={c.key} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <span className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${c.grad} opacity-10 transition-transform group-hover:scale-150`} />
            <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${c.grad} text-white shadow-lg`}>
              <c.icon size={20} />
            </span>
            <p className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">{formatINR(stats[c.key])}</p>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {(stats.pendingOrders > 0 || stats.lowStock > 0) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {stats.pendingOrders > 0 && (
            <Link to="/admin/orders?status=pending" className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition-all hover:shadow-md dark:border-amber-500/30 dark:bg-amber-500/10">
              <Clock size={20} className="text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-sm font-bold text-amber-800 dark:text-amber-300">{stats.pendingOrders} pending order{stats.pendingOrders > 1 ? 's' : ''}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400/70">Awaiting attention</p>
              </div>
            </Link>
          )}
          {stats.lowStock > 0 && (
            <Link to="/admin/products" className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 transition-all hover:shadow-md dark:border-rose-500/30 dark:bg-rose-500/10">
              <AlertTriangle size={20} className="text-rose-600 dark:text-rose-400" />
              <div>
                <p className="text-sm font-bold text-rose-800 dark:text-rose-300">{stats.lowStock} low-stock product{stats.lowStock > 1 ? 's' : ''}</p>
                <p className="text-xs text-rose-600 dark:text-rose-400/70">Restock soon</p>
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Sales — last 30 days</h3>
          <div className="mt-4 h-72">
            {salesChart ? (
              <Line
                data={salesChart}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { ticks: { callback: (v) => '₹' + Number(v).toLocaleString('en-IN') } } },
                }}
              />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No sales data yet</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Sales by category</h3>
          <div className="mt-4 h-72">
            {categoryChart ? (
              <Doughnut
                data={categoryChart}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
              />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Recent orders</h3>
          <Link to="/admin/orders" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
            View all <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentOrders.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No orders yet</td></tr>
              )}
              {recentOrders.map((o) => (
                <tr key={o._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">{o.orderNumber}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{o.user?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">{formatINR(o.total)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ORDER_STATUS_META[o.orderStatus]?.color || 'bg-slate-100 text-slate-600'}`}>
                      {ORDER_STATUS_META[o.orderStatus]?.label || o.orderStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
