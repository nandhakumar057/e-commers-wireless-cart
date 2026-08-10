export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const formatDate = (date, opts = {}) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...opts,
  });

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const finalPrice = (p) =>
  p.discountPrice != null && p.discountPrice < p.price ? p.discountPrice : p.price;

export const discountPercent = (p) => {
  if (p.discountPrice == null || p.discountPrice >= p.price) return 0;
  return Math.round(((p.price - p.discountPrice) / p.price) * 100);
};

export const ORDER_STATUS_META = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400', dot: 'bg-amber-500' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400', dot: 'bg-blue-500' },
  processing: { label: 'Processing', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400', dot: 'bg-indigo-500' },
  shipped: { label: 'Shipped', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400', dot: 'bg-cyan-500' },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400', dot: 'bg-violet-500' },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400', dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', color: 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400', dot: 'bg-rose-500' },
};

export const PAYMENT_STATUS_META = {
  pending: { label: 'Payment Pending', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  failed: { label: 'Payment Failed', color: 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400' },
  refunded: { label: 'Refunded', color: 'bg-slate-200 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300' },
};

export const ORDER_FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export const canCancel = (status) => ['pending', 'confirmed', 'processing'].includes(status);
