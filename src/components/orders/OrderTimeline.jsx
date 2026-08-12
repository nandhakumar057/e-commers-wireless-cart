import React from 'react';
import { Clock, PackageCheck, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';

const OrderTimeline = ({ status = 'pending' }) => {
  const steps = [
    { key: 'pending', label: 'Order Placed', icon: Clock },
    { key: 'processing', label: 'Processing', icon: PackageCheck },
    { key: 'shipped', label: 'In Transit', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
  ];

  const getStepIndex = (st) => {
    switch (st.toLowerCase()) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const isCancelled = status.toLowerCase() === 'cancelled';
  const currentIndex = isCancelled ? -1 : getStepIndex(status);

  if (isCancelled) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <div>
          <h5 className="text-sm font-bold">Order Cancelled</h5>
          <p className="text-xs">This order has been cancelled and refunded if applicable.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="relative flex items-center justify-between">
        {/* Connecting Track Line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 z-0" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand-500 z-0 transition-all duration-500"
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {/* Timeline Nodes */}
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCurrent
                    ? 'bg-brand-600 border-brand-400 text-white shadow-lg shadow-brand-500/40 scale-110'
                    : isCompleted
                    ? 'bg-slate-900 border-brand-500 text-brand-400'
                    : 'bg-slate-900 border-slate-700 text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-xs font-semibold mt-2.5 ${
                  isCompleted ? 'text-white' : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
