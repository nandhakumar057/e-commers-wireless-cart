import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../contexts/NotificationContext';
import { createNewOrder } from '../store/slices/orderSlice';
import { paymentService } from '../services/paymentService';
import { initializeRazorpayPayment } from '../utils/razorpay';
import CheckoutForm from '../components/checkout/CheckoutForm';
import CartSummary from '../components/cart/CartSummary';
import { formatCurrency } from '../utils/formatters';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { items, subtotal, tax, shippingFee, discount, total, clearAll } = useCart();
  const { addNotification } = useNotification();
  const [isProcessing, setIsProcessing] = useState(false);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleOrderSubmit = async (formData) => {
    setIsProcessing(true);

    try {
      // Step 1: Create local/Supabase order
      const orderPayload = {
        userId: user?.id || null,
        items,
        subtotal,
        tax,
        shippingFee,
        discount,
        totalAmount: total,
        shippingAddress: formData,
        billingAddress: formData,
      };

      const actionResult = await dispatch(createNewOrder(orderPayload)).unwrap();

      if (!actionResult) {
        throw new Error('Failed to record order details.');
      }

      // Step 2: Initialize Razorpay Gateway
      await initializeRazorpayPayment({
        amount: total,
        orderId: actionResult.order_number || actionResult.id,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        onSuccess: async (paymentResponse) => {
          // Record payment transaction
          await paymentService.recordPayment({
            orderId: actionResult.id,
            razorpayPaymentId: paymentResponse.razorpay_payment_id,
            razorpayOrderId: paymentResponse.razorpay_order_id,
            razorpaySignature: paymentResponse.razorpay_signature,
            amount: total,
            status: 'success',
          });

          clearAll();
          addNotification('Payment verified! Your order has been placed.', 'success');
          setIsProcessing(false);
          navigate(`/orders`);
        },
        onFailure: (err) => {
          setIsProcessing(false);
          addNotification(err.reason || 'Razorpay checkout cancelled or failed.', 'error');
        },
      });
    } catch (err) {
      console.error('Checkout error:', err);
      setIsProcessing(false);
      addNotification(err.message || 'Unable to process order.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Checkout</h1>
        <p className="text-xs text-slate-400">Complete your shipping and Razorpay payment details</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <CheckoutForm onSubmitOrder={handleOrderSubmit} isProcessing={isProcessing} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <CartSummary showCheckoutBtn={false} />

          {/* Mini Item List */}
          <div className="glass-panel p-5 rounded-2xl space-y-3">
            <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
              Items in Order ({items.length})
            </h4>
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between items-center text-xs py-1">
                <div className="flex items-center gap-2 max-w-[200px]">
                  <span className="font-bold text-brand-400">{quantity}x</span>
                  <span className="text-slate-200 truncate">{product.name}</span>
                </div>
                <span className="font-semibold text-white">
                  {formatCurrency((product.discount_price || product.price) * quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
