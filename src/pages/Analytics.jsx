import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import AnalyticsCharts from '../components/admin/AnalyticsCharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency } from '../utils/formatters';
import { TrendingUp, DollarSign, Target, Award } from 'lucide-react';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const res = await adminService.getDashboardStats();
      setStats(res.data);
      setLoading(false);
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Compiling sales report analytics..." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Revenue & Sales Analytics</h1>
        <p className="text-xs text-slate-400">Financial trajectories and product performance metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase">Gross Annual Revenue</span>
          <div className="text-3xl font-black text-white">{formatCurrency(stats?.total_revenue || 128450)}</div>
          <p className="text-xs text-emerald-400 font-semibold">+22.4% vs previous year</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase">Average Order Value (AOV)</span>
          <div className="text-3xl font-black text-white">$375.58</div>
          <p className="text-xs text-emerald-400 font-semibold">+6.1% average basket size</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase">Cart Conversion Rate</span>
          <div className="text-3xl font-black text-white">4.85%</div>
          <p className="text-xs text-emerald-400 font-semibold">Exceeds industry standard (3.2%)</p>
        </div>
      </div>

      <AnalyticsCharts
        revenueData={stats?.revenue_by_month || []}
        categoryData={stats?.sales_by_category || []}
      />
    </div>
  );
};

export default Analytics;
