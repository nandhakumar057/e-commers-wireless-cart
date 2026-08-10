import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ShoppingCart, Truck, ShieldCheck, RotateCcw, ChevronLeft, ChevronRight,
  Check, X, ThumbsUp, Star, Pencil, Trash2,
} from 'lucide-react';
import { productAPI, reviewAPI } from '../api/index.js';
import { finalPrice, discountPercent, formatINR, formatDate } from '../utils/helpers.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { toggleWishlist } from '../store/slices/wishlistSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import RatingStars from '../components/RatingStars.jsx';
import ProductCard from '../components/ProductCard.jsx';
import QuantitySelector from '../components/QuantitySelector.jsx';
import { PageLoader } from '../components/Loader.jsx';

const placeholder = 'https://picsum.photos/seed/placeholder/600/600';

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [ratingBreakdown, setRatingBreakdown] = useState({});
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [editingReview, setEditingReview] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setActiveImage(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'instant' });

    Promise.all([productAPI.get(id), productAPI.related(id), reviewAPI.list(id)])
      .then(([p, r, rv]) => {
        setProduct(p.data.product);
        setRelated(r.data.products);
        setReviews(rv.data.reviews);
        setRatingBreakdown(rv.data.ratingBreakdown);
      })
      .catch((err) => {
        if (err.response?.status === 404) navigate('/shop');
        dispatch(addToast({ type: 'error', message: 'Could not load product.' }));
      })
      .finally(() => setLoading(false));
  }, [id, dispatch, navigate]);

  const wished = useMemo(
    () => wishlistItems.some((p) => p._id === product?._id || p === product?._id),
    [wishlistItems, product]
  );

  if (loading) return <PageLoader label="Loading product…" />;
  if (!product) return null;

  const price = finalPrice(product);
  const off = discountPercent(product);
  const myReview = reviews.find((r) => r.user?._id === user?._id);

  const images = product.images?.length ? product.images : [placeholder];

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${id}` } });
      return;
    }
    setAdding(true);
    try {
      await dispatch(addToCart(product._id, quantity));
      dispatch(addToast({ type: 'success', message: `${quantity} × ${product.name} added to cart` }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Could not add to cart.' }));
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${id}` } });
      return;
    }
    const res = await dispatch(toggleWishlist(product._id));
    dispatch(addToast({ type: 'success', message: res.message }));
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      if (editingReview) {
        const { data } = await reviewAPI.update(editingReview._id, reviewForm);
        setReviews((prev) => prev.map((r) => (r._id === editingReview._id ? { ...r, ...data.review } : r)));
        dispatch(addToast({ type: 'success', message: 'Review updated!' }));
      } else {
        const { data } = await reviewAPI.create({ productId: id, ...reviewForm });
        setReviews((prev) => [data.review, ...prev]);
        dispatch(addToast({ type: 'success', message: 'Review submitted!' }));
      }
      setReviewForm({ rating: 5, title: '', comment: '' });
      setEditingReview(null);
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Could not save review.' }));
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewAPI.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      dispatch(addToast({ type: 'success', message: 'Review deleted.' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Could not delete review.' }));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category?.name || '')}`} className="hover:text-brand-600">
          {product.category?.name || 'Shop'}
        </Link>
        <span>/</span>
        <span className="truncate text-slate-600 dark:text-slate-300">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* ---------- Gallery ---------- */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          {/* Thumbnails */}
          <div className="flex gap-3 sm:flex-col">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  activeImage === i
                    ? 'border-brand-600 shadow-lg shadow-brand-500/20'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`${product.name} ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          {/* Main image */}
          <div className="relative flex-1 overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-800">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                src={images[activeImage]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </AnimatePresence>
            {off > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-rose-500 px-3 py-1.5 text-sm font-bold text-white shadow-lg">
                {off}% OFF
              </span>
            )}
            {product.stock === 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-slate-900/80 px-3 py-1.5 text-sm font-bold text-white backdrop-blur">
                Out of stock
              </span>
            )}
          </div>
        </div>

        {/* ---------- Info ---------- */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">{product.brand}</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <RatingStars value={product.rating || 0} size={16} />
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{product.rating || 'New'}</span>
            <span className="text-sm text-slate-400">({product.numReviews || 0} reviews)</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'}`}>
              {product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-extrabold text-slate-900 dark:text-white">{formatINR(price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">{formatINR(product.price)}</span>
                <span className="rounded-lg bg-emerald-100 px-2 py-1 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  You save {formatINR(product.price - price)}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">Inclusive of all taxes</p>

          {/* Description */}
          <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{product.variants[0].name}:</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={i}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                      i === 0
                        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                        : 'border-slate-200 text-slate-600 hover:border-brand-400 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {v.value}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(product.stock, 1)} disabled={product.stock === 0} />
            <button
              onClick={handleAdd}
              disabled={adding || product.stock === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-8"
            >
              <ShoppingCart size={17} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              onClick={handleWishlist}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all ${
                wished
                  ? 'border-rose-300 bg-rose-50 text-rose-500 dark:bg-rose-500/10'
                  : 'border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-500 dark:border-slate-700 dark:text-slate-300'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart size={18} className={wished ? 'fill-current' : ''} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            {[
              { icon: Truck, label: 'Free shipping', sub: 'On orders ₹999+' },
              { icon: ShieldCheck, label: 'Secure payment', sub: 'UPI, cards & more' },
              { icon: RotateCcw, label: '7-day returns', sub: 'No questions asked' },
            ].map((b) => (
              <div key={b.label} className="flex flex-col items-center gap-1 text-center">
                <b.icon size={20} className="text-brand-600 dark:text-brand-400" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{b.label}</p>
                <p className="text-[10px] text-slate-400">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Specs + Reviews ---------- */}
      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        {/* Specifications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Specifications</h2>
          <dl className="mt-4 space-y-3">
            {Object.entries(product.specifications || {}).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2 text-sm dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 text-sm">
              <dt className="text-slate-500 dark:text-slate-400">SKU</dt>
              <dd className="font-mono font-medium text-slate-800 dark:text-slate-100">{product.sku || 'SS-' + product._id.slice(-6).toUpperCase()}</dd>
            </div>
          </dl>
        </div>

        {/* Reviews */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Customer Reviews</h2>
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">{product.rating || '—'}</span>
              <div>
                <RatingStars value={product.rating || 0} size={14} />
                <p className="text-xs text-slate-400">{product.numReviews || 0} reviews</p>
              </div>
            </div>
          </div>

          {/* Rating breakdown */}
          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((r) => {
              const count = ratingBreakdown[r] || 0;
              const pct = product.numReviews ? (count / product.numReviews) * 100 : 0;
              return (
                <div key={r} className="flex items-center gap-2 text-xs">
                  <span className="w-8 text-slate-400">{r}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right text-slate-400">{count}</span>
                </div>
              );
            })}
          </div>

          {/* Review form */}
          {isAuthenticated && (
            <form onSubmit={submitReview} className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {editingReview ? 'Edit your review' : myReview ? 'You already reviewed this product' : 'Write a review'}
              </p>
              {!myReview || editingReview ? (
                <>
                  <div className="mb-3 flex items-center gap-2">
                    <RatingStars value={reviewForm.rating} size={22} onChange={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
                    <span className="text-sm font-semibold text-slate-500">{reviewForm.rating}.0</span>
                  </div>
                  <input
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Review title"
                    required
                    className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                    placeholder="Share your experience…"
                    required
                    rows={3}
                    className="mb-3 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                      <ThumbsUp size={14} /> {editingReview ? 'Update' : 'Submit'}
                    </button>
                    {editingReview && (
                      <button type="button" onClick={() => { setEditingReview(null); setReviewForm({ rating: 5, title: '', comment: '' }); }} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                        Cancel
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400">You can edit or delete your review below.</p>
              )}
            </form>
          )}

          {/* Review list */}
          <div className="mt-5 space-y-4">
            {reviews.length === 0 && <p className="py-4 text-center text-sm text-slate-400">No reviews yet. Be the first to review!</p>}
            {reviews.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-600 text-sm font-bold text-white">
                      {r.user?.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{r.user?.name}</p>
                      <div className="flex items-center gap-2">
                        <RatingStars value={r.rating} size={12} />
                        <span className="text-[11px] text-slate-400">{formatDate(r.createdAt)}{r.isEdited ? ' · edited' : ''}</span>
                      </div>
                    </div>
                  </div>
                  {r.user?._id === user?._id && (
                    <div className="flex gap-1">
                      <button onClick={() => { setEditingReview(r); setReviewForm({ rating: r.rating, title: r.title, comment: r.comment }); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800" aria-label="Edit review">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => deleteReview(r._id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800" aria-label="Delete review">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{r.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Related ---------- */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">You might also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
