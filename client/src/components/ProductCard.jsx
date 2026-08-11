import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Eye, Star, Check } from 'lucide-react';
import { finalPrice, discountPercent, formatINR } from '../utils/helpers.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { toggleWishlist } from '../store/slices/wishlistSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import RatingStars from './RatingStars.jsx';

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const wished = wishlistItems.some((p) => p._id === product._id || p === product._id);
  const price = finalPrice(product);
  const off = discountPercent(product);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setAdding(true);
    try {
      await dispatch(addToCart(product._id, 1));
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
      dispatch(addToast({ type: 'success', message: 'Added to cart!' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Could not add to cart.' }));
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wishlist' } });
      return;
    }
    try {
      const res = await dispatch(toggleWishlist(product._id));
      dispatch(addToast({ type: 'success', message: res.message }));
    } catch {}
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.4) }}
      className="group relative"
    >
      <Link
        to={`/product/${product._id}`}
        className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src={product.images?.[0] || 'https://picsum.photos/seed/placeholder/600/600'}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {off > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              {off}% OFF
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
              Out of stock
            </span>
          )}

          {/* Hover actions */}
          <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
            <button
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-lg backdrop-blur transition-all hover:scale-110 ${
                wished ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:text-rose-500 dark:bg-slate-800/90 dark:text-slate-300'
              }`}
            >
              <Heart size={16} className={wished ? 'fill-current' : ''} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(`/product/${product._id}`);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-lg backdrop-blur transition-all hover:scale-110 hover:text-brand-600 dark:bg-slate-800/90 dark:text-slate-300"
              aria-label="View details"
            >
              <Eye size={16} />
            </button>
          </div>

          {!isAuthenticated && (
            <button
              onClick={handleWishlist}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-lg backdrop-blur sm:hidden"
              aria-label="Toggle wishlist"
            >
              <Heart size={16} className={wished ? 'fill-rose-500 text-rose-500' : ''} />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{product.brand}</p>
          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-800 transition-colors group-hover:text-brand-600 dark:text-slate-100 dark:group-hover:text-brand-400">
            {product.name}
          </h3>

          <div className="mt-2 flex items-center gap-1.5">
            <RatingStars value={product.rating || 0} size={13} />
            <span className="text-xs text-slate-400">({product.numReviews || 0})</span>
          </div>

          <div className="mt-2.5 flex items-end justify-between">
            <div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">{formatINR(price)}</span>
              {off > 0 && (
                <span className="ml-2 text-xs text-slate-400 line-through">{formatINR(product.price)}</span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              added
                ? 'bg-emerald-500 text-white'
                : product.stock === 0
                  ? 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                  : 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-md shadow-brand-600/25 hover:shadow-lg hover:brightness-110 active:scale-[0.98]'
            }`}
          >
            {added ? (
              <>
                <Check size={16} /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={16} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </Link>
    </motion.div>
  );
}
