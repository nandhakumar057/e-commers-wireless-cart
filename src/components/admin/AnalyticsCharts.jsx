import React from 'react';
import { TrendingUp, PieChart, BarChart3 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const AnalyticsCharts = ({ revenueData = [], categoryData = [] }) => {
  const maxRevenue = Math.max(...revenueData.map((d) => d.revenue), 40000);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Monthly Revenue Bar Chart */}
      <div className="lg:col-span-8 glass-panel p-6 rounded-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-400" />
              <span>Revenue Overview (2026)</span>
            </h3>
            <p className="text-xs text-slate-400">Monthly gross sales trajectory</p>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            +18.4% YOY
          </span>
        </div>

        {/* Custom CSS Bar Chart */}
        <div className="h-64 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
          {revenueData.map((item, idx) => {
            const heightPercent = Math.round((item.revenue / maxRevenue) * 100);

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-slate-200 text-[10px] font-bold px-2 py-1 rounded border border-slate-700 pointer-events-none mb-1 shadow">
                  {formatCurrency(item.revenue)}
                </div>
                <div
                  className="w-full bg-gradient-to-t from-brand-600 to-indigo-400 rounded-t-lg transition-all group-hover:brightness-125 shadow-lg shadow-brand-500/20"
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[11px] font-semibold text-slate-400">{item.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Sales Breakdown */}
      <div className="lg:col-span-4 glass-panel p-6 rounded-2xl space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <PieChart className="w-5 h-5 text-brand-400" />
            <span>Sales by Category</span>
          </h3>
          <p className="text-xs text-slate-400">Product category share</p>
        </div>

        <div className="space-y-4 pt-2">
          {categoryData.map((cat, idx) => {
            const colors = ['bg-brand-500', 'bg-indigo-400', 'bg-purple-400', 'bg-emerald-400'];
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">{cat.category}</span>
                  <span className="text-white">{cat.sales}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full ${colors[idx % colors.length]} rounded-full`}
                    style={{ width: `${cat.sales}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
