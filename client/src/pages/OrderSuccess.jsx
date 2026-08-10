import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, Truck, FileText, ArrowRight } from 'lucide-react';
import { orderAPI } from '../api/index.js';
import { formatINR, formatDateTime, ORDER_STATUS_META } from '../utils/helpers.js';
import { PageLoader } from '../components/Loader.jsx';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.get(id).then(({ data }) => setOrder(data.order)).catch(() => {});
  }, [id]);

  if (!order) return <PageLoader label="Confirming your order…" />;

  const statusMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;

  const downloadInvoice = async () => {
    const res = await orderAPI.invoice(id);
    const blob = new Blob([res.data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2, stiffness: 200 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/15"
        >
          <CheckCircle2 size={42} className="text-emerald-500" />
        </motion.div>
        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Order placed successfully! 🎉
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Order <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{order.orderNumber}</span> · {formatDateTime(order.createdAt)}
        </p>
        <span className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold ${statusMeta.color}`}>
          <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} /> {statusMeta.label} · Payment {order.paymentStatus}
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Order summary</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {order.items.map((item) => (
            <div key={item.product} className="flex gap-4 p-4">
              <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{formatINR(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2 border-t border-slate-100 p-5 text-sm dark:border-slate-800">
          <div className="flex justify-between text-slate-500 dark:text-slate-400"><span>Subtotal</span><span>{formatINR(order.itemsPrice)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>−{formatINR(order.discount)}</span></div>}
          <div className="flex justify-between text-slate-500 dark:text-slate-400"><span>Tax</span><span>{formatINR(order.tax)}</span></div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}</span></div>
          <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
            <span>Total paid</span><span>{formatINR(order.total)}</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-6 flex flex-wrap items-center justify-center gap-3"
      >
        <Link to={`/orders/${order._id}`} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5">
          <Truck size={16} /> Track order
        </Link>
        <Link to="/orders" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <Package size={16} /> My orders
        </Link>
        <button onClick={downloadInvoice} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <FileText size={16} /> Download invoice
        </button>
        <Link to="/shop" className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          Continue shopping <ArrowRight size={15} />
        </Link>
      </motion.div>
    </div>
  );
}
