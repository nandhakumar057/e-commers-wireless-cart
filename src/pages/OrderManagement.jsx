import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { orderService } from '../services/orderService';
import { useNotification } from '../contexts/NotificationContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ShoppingCart, Eye, MapPin } from 'lucide-react';
import Modal from '../components/common/Modal';

const OrderManagement = () => {
  const { addNotification } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const res = await adminService.getAllOrders();
      setOrders(res.data || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    const res = await orderService.updateOrderStatus(orderId, newStatus);
    if (!res.error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      addNotification(`Updated order status to "${newStatus}"`, 'success');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading customer orders..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Order Management</h1>
        <p className="text-xs text-slate-400">View and update customer fulfillment status ({orders.length})</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-4">Order Number</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status Update</th>
                <th className="p-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="p-4 font-mono font-bold text-white">{order.order_number}</td>
                  <td className="p-4 font-medium">
                    {order.shipping_address?.full_name || order.profiles?.full_name || 'Customer'}
                  </td>
                  <td className="p-4 font-extrabold text-white">{formatCurrency(order.total_amount)}</td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-1.5 rounded-lg text-brand-400 hover:text-white hover:bg-slate-800"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details View Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order ${selectedOrder.order_number}`}
        >
          <div className="space-y-4 text-xs text-slate-200">
            <div className="flex justify-between border-b border-slate-800 pb-2">
              <span>Date: <strong>{formatDateTime(selectedOrder.created_at)}</strong></span>
              <span>Status: <strong className="capitalize text-brand-400">{selectedOrder.status}</strong></span>
            </div>

            {selectedOrder.shipping_address && (
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="font-bold text-white flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-400" /> Shipping Address
                </span>
                <p>{selectedOrder.shipping_address.full_name}</p>
                <p>{selectedOrder.shipping_address.street_address}, {selectedOrder.shipping_address.city}</p>
                <p>Phone: {selectedOrder.shipping_address.phone}</p>
              </div>
            )}

            <div className="space-y-2">
              <h5 className="font-bold text-white uppercase tracking-wider">Line Items</h5>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/60">
                  <span>{item.product_name} x {item.quantity}</span>
                  <span className="font-bold">{formatCurrency(item.product_price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 flex justify-between text-sm font-bold text-white">
              <span>Total Paid</span>
              <span className="text-brand-300">{formatCurrency(selectedOrder.total_amount)}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OrderManagement;
