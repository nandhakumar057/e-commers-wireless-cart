import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowRight, Bookmark, Tag } from 'lucide-react';
import { fetchCart, updateCartItem, removeCartItem } from '../store/slices/cartSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { finalPrice, formatINR } from '../utils/helpers.js';
import QuantitySelector from '../components/QuantitySelector.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, savedForLater, isLoading } = useSelector((s) => s.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const subtotal = items.reduce((sum, i) => sum + finalPrice(i.product) * i.quantity, 0);
  const savings = items.reduce(
    (sum, i) => sum + (i.product.discountPrice != null && i.product.discountPrice < i.product.price
      ? (i.product.price - i.product.discountPrice) * i.quantity
      : 0),
    0
  );

  const handleQty = async (item, qty) => {
    await dispatch(updateCartItem(item.product._id, { quantity: qty }));
  };

  const handleSaveLater = async (item, flag) => {
    await dispatch(updateCartItem(item.product._id, { savedForLater: flag }));
    dispatch(addToast({ type: 'info', message: flag ? 'Saved for later' : 'Moved back to cart' }));
  };

  const handleRemove = async (productId) => {
    await dispatch(removeCartItem(productId));
    dispatch(addToast({ type: 'info', message: 'Removed from cart' }));
  };

  if (isLoading && items.length === 0) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader size={36} /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        Shopping Cart <span className="text-base font-semibold text-slate-400">({items.length} item{items.length !== 1 ? 's' : ''})</span>
      </h1>

      {items.length === 0 && savedForLater.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            message="Looks like you haven't added anything yet. Explore our latest deals!"
            actionLabel="Start shopping"
            actionTo="/shop"
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* Items */}
          <div className="space-y-4">
            <AnimatePresence>
              {items.map((item) => {
                const p = item.product;
                if (!p) return null;
                return (
                  <motion.div
                    key={p._id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                  >
                    <Link to={`/product/${p._id}`} className="shrink-0">
                      <img src={p.images?.[0]} alt={p.name} className="h-24 w-24 rounded-xl object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link to={`/product/${p._id}`} className="line-clamp-1 text-sm font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-100">
                            {p.name}
                          </Link>
                          <p className="text-xs text-slate-400">{p.brand}</p>
                        </div>
                        <button onClick={() => handleRemove(p._id)} className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Remove item">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                        <QuantitySelector value={item.quantity} onChange={(q) => handleQty(item, q)} max={Math.max(p.stock, 1)} />
                        <div className="text-right">
                          <p className="text-base font-bold text-slate-900 dark:text-white">{formatINR(finalPrice(p) * item.quantity)}</p>
                          {p.discountPrice != null && p.discountPrice < p.price && (
                            <p className="text-xs text-slate-400 line-through">{formatINR(p.price * item.quantity)}</p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleSaveLater(item, true)}
                        className="mt-2 flex w-fit items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                      >
                        <Bookmark size={13} /> Save for later
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Saved for later */}
            {savedForLater.length > 0 && (
              <div className="pt-4">
                <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-white">Saved for later</h2>
                <div className="space-y-3">
                  {savedForLater.map((item) => {
                    const p = item.product;
                    if (!p) return null;
                    return (
                      <div key={p._id} className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-900/50">
                        <Link to={`/product/${p._id}`}>
                          <img src={p.images?.[0]} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{p.name}</p>
                          <p className="text-xs text-slate-400">{formatINR(finalPrice(p))}</p>
                        </div>
                        <button onClick={() => handleSaveLater(item, false)} className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
                          Move to cart
                        </button>
                        <button onClick={() => handleRemove(p._id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Remove saved item">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="h-fit lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Order Summary</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold">{formatINR(subtotal)}</dd>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <dt>Savings</dt>
                    <dd className="font-semibold">−{formatINR(savings)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <dt>Shipping</dt>
                  <dd className="font-semibold">{subtotal >= 999 || subtotal === 0 ? 'FREE' : formatINR(49)}</dd>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <dt>Tax (GST)</dt>
                  <dd className="font-semibold">Calculated at checkout</dd>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                  <dt className="text-base font-bold text-slate-900 dark:text-white">Total</dt>
                  <dd className="font-display text-xl font-extrabold text-slate-900 dark:text-white">{formatINR(subtotal)}</dd>
                </div>
              </dl>
              {subtotal < 999 && subtotal > 0 && (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                  <Tag size={13} /> Add {formatINR(999 - subtotal)} more for FREE shipping!
                </p>
              )}
              <button
                onClick={() => navigate('/checkout')}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:shadow-2xl"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
              <Link to="/shop" className="mt-3 block text-center text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
