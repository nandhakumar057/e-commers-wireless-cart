import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  MapPin, CreditCard, ChevronLeft, ChevronRight, ShieldCheck, Loader2, Plus, Trash2, Check, Tag, X,
} from 'lucide-react';
import { userAPI, couponAPI, orderAPI } from '../api/index.js';
import { fetchCart } from '../store/slices/cartSlice.js';
import { clearCartAction } from '../store/slices/cartSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { finalPrice, formatINR } from '../utils/helpers.js';
import { payForOrder } from '../utils/razorpay.js';

const TAX_RATE = 0.05; // 5% GST — matches server
const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 49;

const steps = ['Shipping', 'Review', 'Payment'];

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);

  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [processing, setProcessing] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    userAPI.addresses().then(({ data }) => {
      setAddresses(data.addresses);
      const def = data.addresses.find((a) => a.isDefault) || data.addresses[0];
      setSelectedAddress(def?._id || null);
    });
  }, []);

  useEffect(() => {
    if (items.length === 0 && step === 0) navigate('/cart');
  }, [items, step, navigate]);

  const subtotal = items.reduce((sum, i) => sum + finalPrice(i.product) * i.quantity, 0);
  const discount = appliedCoupon?.discount || 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * TAX_RATE);
  const shipping = taxable >= FREE_SHIPPING_ABOVE || taxable === 0 ? 0 : SHIPPING_FEE;
  const total = Math.round(taxable + tax + shipping);

  const selectedAddr = useMemo(() => addresses.find((a) => a._id === selectedAddress), [addresses, selectedAddress]);

  const saveAddress = async (data) => {
    try {
      const { data: res } = await userAPI.addAddress({ ...data, isDefault: addresses.length === 0 });
      setAddresses((prev) => [res.address, ...prev]);
      setSelectedAddress(res.address._id);
      setShowForm(false);
      reset();
      dispatch(addToast({ type: 'success', message: 'Address saved!' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Could not save address.' }));
    }
  };

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const { data } = await couponAPI.validate(coupon, subtotal);
      setAppliedCoupon(data);
      dispatch(addToast({ type: 'success', message: data.message }));
    } catch (err) {
      setAppliedCoupon(null);
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Invalid coupon.' }));
    }
  };

  const placeOrderAndPay = async () => {
    if (!selectedAddr) {
      dispatch(addToast({ type: 'error', message: 'Please select a shipping address.' }));
      return;
    }
    setProcessing(true);
    try {
      const { data } = await orderAPI.create({
        addressId: selectedAddress,
        couponCode: appliedCoupon?.coupon?.code || undefined,
      });
      const order = data.order;

      const payment = await payForOrder({
        amount: order.total,
        orderId: order._id,
        onMock: () => dispatch(addToast({ type: 'info', message: 'Demo mode: simulating payment…' })),
      });

      if (payment.success) {
        await dispatch(clearCartAction());
        dispatch(addToast({ type: 'success', message: 'Order placed successfully! 🎉' }));
        navigate(`/order-success/${payment.order._id}`, { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Payment failed. Please try again.';
      dispatch(addToast({ type: 'error', message: msg }));
    } finally {
      setProcessing(false);
    }
  };

  const inputCls = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-all focus:ring-2 ${
      hasError
        ? 'border-rose-300 focus:ring-rose-200 dark:border-rose-500/50'
        : 'border-slate-200 focus:border-brand-400 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900'
    } dark:focus:ring-brand-500/20`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Checkout</h1>

      {/* Stepper */}
      <div className="mt-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all ${
              i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30' : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}>
              {i < step ? <Check size={16} /> : i + 1}
            </div>
            <span className={`hidden text-sm font-semibold sm:block ${i <= step ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>{s}</span>
            {i < steps.length - 1 && <div className={`h-0.5 flex-1 rounded ${i < step ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <AnimatePresence mode="wait">
            {/* ---------- STEP 1: Address ---------- */}
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                    <MapPin size={18} className="text-brand-600" /> Shipping Address
                  </h2>
                  {!showForm && (
                    <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
                      <Plus size={14} /> Add new
                    </button>
                  )}
                </div>

                {showForm ? (
                  <form onSubmit={handleSubmit(saveAddress)} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Full name</label>
                        <input {...register('fullName', { required: 'Required' })} className={inputCls(errors.fullName)} placeholder="John Doe" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Mobile</label>
                        <input {...register('mobile', { required: 'Required', pattern: { value: /^[+]?[\d\s-]{8,15}$/, message: 'Invalid number' } })} className={inputCls(errors.mobile)} placeholder="+91 98765 43210" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Address line 1</label>
                        <input {...register('line1', { required: 'Required' })} className={inputCls(errors.line1)} placeholder="House no, street, area" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Address line 2 (optional)</label>
                        <input {...register('line2')} className={inputCls(false)} placeholder="Landmark" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">City</label>
                        <input {...register('city', { required: 'Required' })} className={inputCls(errors.city)} placeholder="Bengaluru" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">State</label>
                        <input {...register('state', { required: 'Required' })} className={inputCls(errors.state)} placeholder="Karnataka" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Country</label>
                        <input {...register('country')} className={inputCls(false)} placeholder="India" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Postal code</label>
                        <input {...register('postalCode', { required: 'Required' })} className={inputCls(errors.postalCode)} placeholder="560038" />
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">Save address</button>
                      <button type="button" onClick={() => setShowForm(false)} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((a) => (
                      <button
                        key={a._id}
                        onClick={() => setSelectedAddress(a._id)}
                        className={`flex w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition-all ${
                          selectedAddress === a._id
                            ? 'border-brand-600 bg-brand-50/60 shadow-lg shadow-brand-500/10 dark:bg-brand-500/5'
                            : 'border-slate-200 bg-white hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <span className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selectedAddress === a._id ? 'border-brand-600 bg-brand-600' : 'border-slate-300 dark:border-slate-600'}`}>
                          {selectedAddress === a._id && <Check size={11} className="text-white" />}
                        </span>
                        <div className="min-w-0 flex-1 text-left">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {a.fullName} <span className="ml-1 text-xs font-normal text-slate-400">{a.mobile}</span>
                            {a.isDefault && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">DEFAULT</span>}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            {a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.postalCode}, {a.country}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            userAPI.deleteAddress(a._id).then(() => {
                              setAddresses((prev) => prev.filter((x) => x._id !== a._id));
                              if (selectedAddress === a._id) setSelectedAddress(addresses.find((x) => x._id !== a._id)?._id || null);
                            });
                          }}
                          className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800"
                          aria-label="Delete address"
                        >
                          <Trash2 size={15} />
                        </button>
                      </button>
                    ))}
                    {addresses.length === 0 && !showForm && (
                      <button onClick={() => setShowForm(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 py-8 text-sm font-semibold text-slate-400 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700">
                        <Plus size={16} /> Add a shipping address
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setStep(1)}
                    disabled={!selectedAddr}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Continue to Review <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ---------- STEP 2: Review ---------- */}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="mb-4 font-display text-lg font-bold text-slate-900 dark:text-white">Order Review</h2>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  {items.map((item) => {
                    const p = item.product;
                    return (
                      <div key={p._id} className="flex gap-3 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800">
                        <img src={p.images?.[0]} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{p.name}</p>
                          <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{formatINR(finalPrice(p) * item.quantity)}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Shipping to</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    {selectedAddr?.fullName} · {selectedAddr?.mobile}
                    <br />
                    {selectedAddr?.line1}{selectedAddr?.line2 ? `, ${selectedAddr.line2}` : ''}, {selectedAddr?.city}, {selectedAddr?.state} {selectedAddr?.postalCode}
                  </p>
                </div>

                {/* Coupon */}
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><Tag size={15} className="text-brand-600" /> Apply coupon</label>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      placeholder="e.g. WELCOME10"
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-sm uppercase outline-none focus:ring-2 dark:bg-slate-900 ${appliedCoupon ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/5' : 'border-slate-200 focus:border-brand-400 focus:ring-brand-200 dark:border-slate-700'}`}
                    />
                    {appliedCoupon ? (
                      <button onClick={() => { setAppliedCoupon(null); setCoupon(''); }} className="rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-600" aria-label="Remove coupon">
                        <X size={16} />
                      </button>
                    ) : (
                      <button onClick={applyCoupon} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">Apply</button>
                    )}
                  </div>
                  {appliedCoupon && (
                    <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      ✓ {appliedCoupon.coupon.code} — you save {formatINR(appliedCoupon.discount)}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex justify-between">
                  <button onClick={() => setStep(0)} className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <ChevronLeft size={16} /> Back
                  </button>
                  <button onClick={() => setStep(2)} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5">
                    Continue to Payment <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ---------- STEP 3: Payment ---------- */}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="mb-4 font-display text-lg font-bold text-slate-900 dark:text-white">Payment</h2>
                <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-accent-400/10 p-6 dark:border-brand-500/30 dark:from-brand-500/5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 text-white shadow-lg">
                      <CreditCard size={22} />
                    </span>
                    <div>
                      <p className="font-display text-base font-bold text-slate-900 dark:text-white">Secure checkout via Razorpay</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">UPI · Cards · Net Banking · Wallets — 256-bit encrypted</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                    {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net Banking', 'Wallet'].map((m) => (
                      <span key={m} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{m}</span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <ShieldCheck size={17} /> Your payment details are protected. Total payable: {formatINR(total)}
                  </div>
                  <button
                    onClick={placeOrderAndPay}
                    disabled={processing}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-4 text-sm font-bold text-white shadow-xl shadow-brand-600/30 transition-all hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {processing ? (
                      <><Loader2 size={17} className="animate-spin" /> Processing payment…</>
                    ) : (
                      <>Pay {formatINR(total)} securely</>
                    )}
                  </button>
                </div>
                <div className="mt-4">
                  <button onClick={() => setStep(1)} className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <ChevronLeft size={16} /> Back to review
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---------- Summary sidebar ---------- */}
        <div className="h-fit lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Subtotal</dt>
                <dd className="font-semibold">{formatINR(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <dt>Coupon ({appliedCoupon?.coupon?.code})</dt>
                  <dd className="font-semibold">−{formatINR(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Tax (GST 5%)</dt>
                <dd className="font-semibold">{formatINR(tax)}</dd>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Shipping</dt>
                <dd className="font-semibold">{shipping === 0 ? 'FREE' : formatINR(shipping)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                <dt className="text-base font-bold text-slate-900 dark:text-white">Total</dt>
                <dd className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">{formatINR(total)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
