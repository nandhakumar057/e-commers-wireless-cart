import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Package, ChevronRight } from 'lucide-react';
import { fetchMyOrders } from '../store/slices/orderSlice.js';
import { formatINR, formatDate, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../utils/helpers.js';
import Pagination from '../components/Pagination.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/Loader.jsx';

export default function Orders() {
  const dispatch = useDispatch();
  const { mine, pagination, isLoading } = useSelector((s) => s.orders);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchMyOrders(page));
  }, [dispatch, page]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">My Orders</h1>

      {isLoading && mine.length === 0 ? (
        <PageLoader label="Loading orders…" />
      ) : mine.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Package}
            title="No orders yet"
            message="When you place an order, it will appear here with live tracking."
            actionLabel="Start shopping"
            actionTo="/shop"
          />
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-4">
            {mine.map((o) => {
              const status = ORDER_STATUS_META[o.orderStatus] || ORDER_STATUS_META.pending;
              const payment = PAYMENT_STATUS_META[o.paymentStatus] || PAYMENT_STATUS_META.pending;
              return (
                <Link
                  key={o._id}
                  to={`/orders/${o._id}`}
                  className="group block rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">{o.orderNumber}</p>
                      <p className="text-xs text-slate-400">{formatDate(o.createdAt)} · {o.items.length} item{o.items.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}>{status.label}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${payment.color}`}>{payment.label}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex -space-x-3">
                      {o.items.slice(0, 4).map((item, i) => (
                        <img
                          key={i}
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-xl border-2 border-white object-cover dark:border-slate-900"
                          loading="lazy"
                        />
                      ))}
                      {o.items.length > 4 && (
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white bg-slate-100 text-xs font-bold text-slate-500 dark:border-slate-900 dark:bg-slate-800">
                          +{o.items.length - 4}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">{formatINR(o.total)}</span>
                      <ChevronRight size={18} className="text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-500" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-8">
            <Pagination page={page} pages={pagination.pages} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
