import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserOrders } from '../store/slices/orderSlice';
import { useAuth } from '../hooks/useAuth';
import OrderTimeline from '../components/orders/OrderTimeline';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { Package, Truck, Calendar, MapPin, CheckCircle2 } from 'lucide-react';

const Orders = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchUserOrders(user?.id));
  }, [dispatch, user]);

  if (loading) {
    return <LoadingSpinner label="Fetching your order history..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Order History & Tracking</h1>
        <p className="text-xs text-slate-400">View live status updates for your purchases ({orders.length})</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-4">
          <Package className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Orders Found</h3>
          <p className="text-xs text-slate-400">You have not placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="glass-panel p-6 rounded-2xl space-y-6 border border-slate-800">
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-extrabold text-white">{order.order_number}</h3>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 capitalize">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" /> {formatDateTime(order.created_at)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-slate-500" /> Tracking: <strong className="text-slate-200">{order.tracking_number || 'TRK-PENDING'}</strong>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Amount</span>
                  <span className="text-xl font-extrabold text-white">{formatCurrency(order.total_amount)}</span>
                </div>
              </div>

              {/* Order Timeline Visualizer */}
              <OrderTimeline status={order.status} />

              {/* Purchased Items List */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ordered Products</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                      {item.image_url && (
                        <img src={item.image_url} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-950 shrink-0" />
                      )}
                      <div className="flex-1">
                        <h5 className="text-xs font-bold text-white line-clamp-1">{item.product_name}</h5>
                        <p className="text-[11px] text-slate-400">
                          Qty: {item.quantity} × {formatCurrency(item.product_price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address Footer */}
              {order.shipping_address && (
                <div className="text-xs text-slate-400 pt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
                  <span>
                    Delivering to: <strong className="text-slate-200">{order.shipping_address.full_name}</strong> ({order.shipping_address.street_address}, {order.shipping_address.city})
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
