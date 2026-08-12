import React from 'react';
import { DollarSign, ShoppingBag, Package, Users, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const DashboardCards = ({ stats }) => {
  const cards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.total_revenue || 128450),
      change: '+14.2% vs last month',
      icon: DollarSign,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    },
    {
      title: 'Total Orders',
      value: stats?.total_orders || 342,
      change: '+8.4% growth',
      icon: ShoppingBag,
      color: 'from-brand-500/20 to-indigo-500/10 border-brand-500/30 text-brand-400',
    },
    {
      title: 'Active Products',
      value: stats?.total_products || 48,
      change: '12 Featured',
      icon: Package,
      color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-400',
    },
    {
      title: 'Total Customers',
      value: stats?.total_customers || 219,
      change: '+24 new this week',
      icon: Users,
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-6 rounded-2xl bg-gradient-to-br border ${card.color} glass-card space-y-3 shadow-lg`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.title}</span>
              <div className="w-10 h-10 rounded-xl bg-slate-900/80 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div className="text-2xl font-extrabold text-white">{card.value}</div>

            <div className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{card.change}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardCards;
