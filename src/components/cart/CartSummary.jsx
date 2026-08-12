import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useCart } from '../../hooks/useCart';
import { useNotification } from '../../contexts/NotificationContext';

const CartSummary = ({ showCheckoutBtn = true, onProceed }) => {
  const { subtotal, tax, shippingFee, discount, total, appliedCoupon, applyCouponCode, removeCouponCode } = useCart();
  const { addNotification } = useNotification();
  const [code, setCode] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    if (code.toUpperCase() === 'AURA10') {
      applyCouponCode({ code: 'AURA10', type: 'percentage', value: 10 });
      addNotification('Coupon AURA10 applied (10% OFF)!', 'success');
      setCode('');
    } else if (code.toUpperCase() === 'VIP50') {
      applyCouponCode({ code: 'VIP50', type: 'fixed', value: 50 });
      addNotification('Coupon VIP50 applied ($50 OFF)!', 'success');
      setCode('');
    } else {
      addNotification('Invalid coupon code. Try AURA10 or VIP50', 'error');
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl space-y-6 text-slate-200">
      <h3 className="text-lg font-bold text-white pb-4 border-b border-slate-800">Order Summary</h3>

      {/* Coupon Code Input */}
      <form onSubmit={handleApplyCoupon} className="space-y-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Promo / Coupon Code</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. AURA10"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 uppercase font-mono focus:outline-none focus:border-brand-500"
          />
          <button
            type="submit"
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            Apply
          </button>
        </div>
        {appliedCoupon && (
          <div className="flex items-center justify-between text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-lg">
            <span className="flex items-center gap-1 font-mono font-bold">
              <Tag className="w-3.5 h-3.5" /> {appliedCoupon.code} Applied
            </span>
            <button onClick={removeCouponCode} className="text-emerald-400 hover:underline">
              Remove
            </button>
          </div>
        )}
      </form>

      {/* Cost Breakdown */}
      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-slate-300">
          <span>Subtotal</span>
          <span className="font-semibold text-white">{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between text-slate-300">
          <span>Estimated Tax (8%)</span>
          <span>{formatCurrency(tax)}</span>
        </div>

        <div className="flex justify-between text-slate-300">
          <span>Shipping Fee</span>
          <span>{shippingFee === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : formatCurrency(shippingFee)}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-emerald-400 font-semibold">
            <span>Discount</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}

        <div className="border-t border-slate-800 pt-3 flex justify-between text-lg font-bold text-white">
          <span>Total</span>
          <span className="text-brand-300">{formatCurrency(total)}</span>
        </div>
      </div>

      {showCheckoutBtn && (
        <Link
          to="/checkout"
          onClick={onProceed}
          className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-brand-600/30 active:scale-95"
        >
          <span>Proceed to Checkout</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Secure 256-Bit SSL Encrypted Payment</span>
      </div>
    </div>
  );
};

export default CartSummary;
