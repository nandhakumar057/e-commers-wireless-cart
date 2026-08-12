import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import DashboardCards from '../components/admin/DashboardCards';
import AnalyticsCharts from '../components/admin/AnalyticsCharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { ShoppingBag, Package, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const statsRes = await adminService.getDashboardStats();
      const ordersRes = await adminService.getAllOrders();
      setStats(statsRes.data);
      setRecentOrders((ordersRes.data || []).slice(0, 5));
      setLoading(false);
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading store dashboard analytics..." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Store Analytics Overview</h1>
        <p className="text-xs text-slate-400">Real-time revenue, order fulfillment, and metrics</p>
      </div>

      {/* KPI Cards */}
      <DashboardCards stats={stats} />

      {/* Analytics Charts */}
      <AnalyticsCharts
        revenueData={stats?.revenue_by_month || []}
        categoryData={stats?.sales_by_category || []}
      />

      {/* Recent Orders Table */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-400" />
            <span>Recent Orders</span>
          </h3>
          <Link to="/admin/orders" className="text-xs font-semibold text-brand-400 hover:underline flex items-center gap-1">
            View All Orders <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Order Number</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Status</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="p-3 font-mono font-bold text-white">{order.order_number}</td>
                  <td className="p-3">{order.shipping_address?.full_name || order.profiles?.full_name || 'Guest User'}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 capitalize font-semibold">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-white">{formatCurrency(order.total_amount)}</td>
                  <td className="p-3 text-slate-400">{formatDateTime(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
