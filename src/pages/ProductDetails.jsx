import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, fetchProducts } from '../store/slices/productSlice';
import { fetchProductReviews, submitReview } from '../store/slices/reviewSlice';
import { toggleWishlist } from '../store/slices/wishlistSlice';
import { useCart } from '../hooks/useCart';
import { useNotification } from '../contexts/NotificationContext';
import { formatCurrency } from '../utils/formatters';
import ReviewSection from '../components/product/ReviewSection';
import ProductGrid from '../components/product/ProductGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Star, ShoppingBag, Heart, Shield, Truck, RotateCcw, Check, ArrowLeft } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { addItem } = useCart();
  const { addNotification } = useNotification();

  const { selectedProduct: product, products, loading } = useSelector((state) => state.products);
  const reviewsByProduct = useSelector((state) => state.reviews.reviewsByProduct);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
      dispatch(fetchProductReviews(id));
      dispatch(fetchProducts());
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      const img = product.images?.[0] || product.image_url;
      setSelectedImage(img);
    }
  }, [product]);

  if (loading || !product) {
    return <LoadingSpinner label="Loading product specifications..." />;
  }

  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const reviews = reviewsByProduct[product.id] || [];
  const relatedProducts = products.filter((p) => p.category_id === product.category_id && p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    addItem(product, quantity);
    addNotification(`Added ${quantity} x ${product.name} to cart`, 'success');
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product));
    addNotification(
      isWishlisted ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`,
      isWishlisted ? 'info' : 'success'
    );
  };

  const images = product.images?.length ? product.images : [product.image_url || selectedImage];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Shop Catalog
      </Link>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 relative">
            <img
              src={selectedImage || images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discount_price && (
              <span className="absolute top-4 left-4 bg-rose-600/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                SALE
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImage === img ? 'border-brand-500 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Specifications & CTA */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider">
              {product.category_name || 'Premium Catalog'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">{product.name}</h1>

            <div className="flex items-center gap-4 text-xs pt-1">
              <div className="flex items-center gap-1 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{product.rating || '5.0'}</span>
              </div>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{reviews.length} Customer Reviews</span>
              <span className="text-slate-500">|</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock ({product.stock_quantity || 15} units left)
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-3xl font-extrabold text-white">
              {formatCurrency(product.discount_price || product.price)}
            </span>
            {product.discount_price && (
              <span className="text-base text-slate-500 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

          {/* Attributes */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {Object.entries(product.attributes).map(([key, val]) => (
                <div key={key} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
                  <span className="text-slate-400 capitalize block">{key}</span>
                  <span className="text-white font-semibold">{val}</span>
                </div>
              ))}
            </div>
          )}

          {/* Quantity Selector & CTAs */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-4">
              <label className="text-xs font-semibold text-slate-400 uppercase">Quantity</label>
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 text-slate-400 hover:text-white font-bold"
                >
                  -
                </button>
                <span className="px-4 text-sm font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1 text-slate-400 hover:text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-brand-600/30 active:scale-95"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add to Shopping Cart</span>
              </button>

              <button
                onClick={handleToggleWishlist}
                className={`p-3.5 rounded-xl border transition-all ${
                  isWishlisted
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                }`}
                title="Save to Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* Guarantee Badges */}
          <div className="grid grid-cols-3 gap-3 pt-4 text-center">
            <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs">
              <Truck className="w-4 h-4 text-brand-400 mx-auto mb-1" />
              <span className="text-slate-300 font-medium">Free Express Shipping</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs">
              <Shield className="w-4 h-4 text-brand-400 mx-auto mb-1" />
              <span className="text-slate-300 font-medium">2 Year Warranty</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs">
              <RotateCcw className="w-4 h-4 text-brand-400 mx-auto mb-1" />
              <span className="text-slate-300 font-medium">30 Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <ReviewSection
        productId={product.id}
        reviews={reviews}
        onSubmitReview={(payload) => dispatch(submitReview(payload))}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-slate-800">
          <h3 className="text-xl font-bold text-white">Related Items You May Like</h3>
          <ProductGrid products={relatedProducts} />
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
