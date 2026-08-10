import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, ShoppingCart } from 'lucide-react';
import { fetchAdminOrders } from '../../store/slices/adminSlice.js';
import { orderAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { formatINR, formatDate, ORDER_STATUS_META, PAYMENT_STATUS_META, ORDER_FLOW } from '../../utils/helpers.js';
import Pagination from '../../components/Pagination.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const ALL_STATUSES = [...ORDER_FLOW, 'cancelled'];

export default function AdminOrders() {
  const dispatch = useDispatch();
  const { orders, ordersPagination, isLoading } = useSelector((s) => s.admin);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchAdminOrders({ page, status: status || undefined, search: debounced || undefined }));
  }, [dispatch, page, status, debounced]);

  const changeStatus = async (id, next) => {
    if (!next) return;
    try {
      await orderAPI.updateStatus(id, next, '');
      dispatch(addToast({ type: 'success', message: 'Order status updated.' }));
      dispatch(fetchAdminOrders({ page, status: status || undefined, search: debounced || undefined }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Could not update status.' }));
    }
  };

  const locked = (o) => o.orderStatus === 'cancelled' || o.orderStatus === 'delivered';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Orders</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{ordersPagination.total} orders</p>
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_META[s]?.label || s}</option>
          ))}
        </select>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search order number…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {isLoading && orders.length === 0 ? (
        <PageLoader label="Loading orders…" />
      ) : orders.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders found" message="Orders placed by customers will appear here." />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orders.map((o) => {
                    const meta = ORDER_STATUS_META[o.orderStatus] || ORDER_STATUS_META.pending;
                    const payment = PAYMENT_STATUS_META[o.paymentStatus] || PAYMENT_STATUS_META.pending;
                    return (
                      <tr key={o._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">{o.orderNumber}</td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-700 dark:text-slate-200">{o.user?.name || '—'}</p>
                          <p className="text-xs text-slate-400">{o.user?.email || ''}</p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{formatDate(o.createdAt)}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">{formatINR(o.total)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${payment.color}`}>{payment.label}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={o.orderStatus}
                            disabled={locked(o)}
                            onChange={(e) => changeStatus(o._id, e.target.value)}
                            className={`rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold outline-none focus:border-brand-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 ${meta.color.split(' ')[0]}`}
                          >
                            {ALL_STATUSES.map((s) => (
                              <option key={s} value={s}>{ORDER_STATUS_META[s]?.label || s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-5">
            <Pagination page={page} pages={ordersPagination.pages} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
