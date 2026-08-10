import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { fetchWishlist, removeWishlistItem, toggleWishlist } from '../store/slices/wishlistSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { finalPrice, formatINR } from '../utils/helpers.js';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';

export default function Wishlist() {
  const dispatch = useDispatch();
  const { items, isLoading } = useSelector((s) => s.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const moveToCart = async (p) => {
    try {
      await dispatch(addToCart(p._id, 1));
      await dispatch(removeWishlistItem(p._id));
      dispatch(addToast({ type: 'success', message: `${p.name} moved to cart` }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Could not move to cart.' }));
    }
  };

  if (isLoading && items.length === 0) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader size={36} /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        My Wishlist <span className="text-base font-semibold text-slate-400">({items.length} item{items.length !== 1 ? 's' : ''})</span>
      </h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            message="Tap the heart on any product to save it here for later."
            actionLabel="Browse products"
            actionTo="/shop"
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((p, i) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                <Link to={`/product/${p._id}`}>
                  <img src={p.images?.[0]} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                </Link>
                <button
                  onClick={() => {
                    dispatch(toggleWishlist(p._id));
                    dispatch(addToast({ type: 'info', message: 'Removed from wishlist' }));
                  }}
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-lg backdrop-blur transition-transform hover:scale-110 dark:bg-slate-800/90"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400">{p.brand}</p>
                <Link to={`/product/${p._id}`} className="line-clamp-2 mt-1 block text-sm font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-100">
                  {p.name}
                </Link>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-base font-bold text-slate-900 dark:text-white">{formatINR(finalPrice(p))}</span>
                  {p.discountPrice != null && p.discountPrice < p.price && (
                    <span className="text-xs text-slate-400 line-through">{formatINR(p.price)}</span>
                  )}
                </div>
                <button
                  onClick={() => moveToCart(p)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  <ShoppingCart size={15} /> Move to Cart
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
