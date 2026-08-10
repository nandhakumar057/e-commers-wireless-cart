import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ChevronLeft, FileText, XCircle, Truck, Check, Package } from 'lucide-react';
import { orderAPI } from '../api/index.js';
import { addToast } from '../store/slices/uiSlice.js';
import { formatINR, formatDateTime, ORDER_STATUS_META, ORDER_FLOW, canCancel } from '../utils/helpers.js';
import { PageLoader } from '../components/Loader.jsx';

export default function OrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.get(id).then(({ data }) => setOrder(data.order)).catch(() => navigate('/orders'));
  }, [id, navigate]);

  if (!order) return <PageLoader label="Loading order…" />;

  const status = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
  const flowIndex = ORDER_FLOW.indexOf(order.orderStatus);
  const cancelled = order.orderStatus === 'cancelled';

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

  const cancelOrder = async () => {
    const reason = window.prompt('Reason for cancellation (optional):');
    if (reason === null) return;
    try {
      const { data } = await orderAPI.cancel(id, reason || undefined);
      setOrder(data.order);
      dispatch(addToast({ type: 'success', message: 'Order cancelled.' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Could not cancel order.' }));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/orders" className="mb-5 flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
        <ChevronLeft size={16} /> Back to orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status.color}`}>
            <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${status.dot}`} /> {status.label}
          </span>
          {canCancel(order.orderStatus) && (
            <button onClick={cancelOrder} className="flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-1.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-400 dark:hover:bg-rose-500/10">
              <XCircle size={15} /> Cancel
            </button>
          )}
          <button onClick={downloadInvoice} className="flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300">
            <FileText size={15} /> Invoice
          </button>
        </div>
      </div>

      {/* ---------- Tracking timeline ---------- */}
      {cancelled ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          This order was cancelled{order.cancelReason ? ` — ${order.cancelReason}` : ''}.
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Truck size={18} className="text-brand-600" /> Tracking
          </h2>
          <div className="flex items-center">
            {ORDER_FLOW.map((s, i) => {
              const meta = ORDER_STATUS_META[s];
              const reached = flowIndex >= i;
              return (
                <div key={s} className="flex flex-1 flex-col items-center">
                  <div className="flex w-full items-center">
                    <div className={`h-1 flex-1 rounded ${i === 0 ? 'invisible' : ''} ${reached && flowIndex >= i ? 'bg-gradient-to-r from-brand-500 to-accent-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                      reached ? 'border-brand-500 bg-brand-500 text-white shadow-lg shadow-brand-500/30' : 'border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                    }`}>
                      {reached ? <Check size={15} /> : i + 1}
                    </div>
                    <div className={`h-1 flex-1 rounded ${i === ORDER_FLOW.length - 1 ? 'invisible' : ''} ${reached && flowIndex > i ? 'bg-gradient-to-r from-brand-500 to-accent-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                  </div>
                  <span className={`mt-2 hidden text-center text-[11px] font-semibold sm:block ${reached ? 'text-brand-700 dark:text-brand-300' : 'text-slate-400'}`}>{meta.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            {[...order.statusHistory].reverse().map((h, i) => (
              <div key={i} className="flex gap-3 py-2">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${ORDER_STATUS_META[h.status]?.dot || 'bg-slate-400'}`} />
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {ORDER_STATUS_META[h.status]?.label || h.status}
                    <span className="ml-2 text-xs font-normal text-slate-400">{formatDateTime(h.updatedAt || h.createdAt)}</span>
                  </p>
                  {h.note && <p className="text-xs text-slate-500 dark:text-slate-400">{h.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Items + address + payment ---------- */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 p-4 dark:border-slate-800">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white"><Package size={16} className="text-brand-600" /> Items</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {order.items.map((item) => (
              <div key={item.product} className="flex gap-3 p-4">
                <img src={item.image} alt={item.name} className="h-14 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${item.product}`} className="line-clamp-1 text-sm font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-100">{item.name}</Link>
                  <p className="text-xs text-slate-400">Qty {item.quantity} × {formatINR(item.price)}</p>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{formatINR(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 border-t border-slate-100 p-4 text-sm dark:border-slate-800">
            <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{formatINR(order.itemsPrice)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount{order.coupon ? ` (${order.coupon})` : ''}</span><span>−{formatINR(order.discount)}</span></div>}
            <div className="flex justify-between text-slate-500"><span>Tax</span><span>{formatINR(order.tax)}</span></div>
            <div className="flex justify-between text-slate-500"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}</span></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>Total</span><span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Shipping address</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {order.shippingAddress.fullName} · {order.shippingAddress.mobile}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.country}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Payment</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Method: <span className="font-semibold capitalize">{order.paymentMethod}</span><br />
              Status: <span className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-emerald-600 dark:text-emerald-400' : order.paymentStatus === 'failed' ? 'text-rose-600' : 'text-amber-600'}`}>{order.paymentStatus}</span>
            </p>
            {order.razorpayPaymentId && (
              <p className="mt-1 break-all font-mono text-xs text-slate-400">Ref: {order.razorpayPaymentId}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
