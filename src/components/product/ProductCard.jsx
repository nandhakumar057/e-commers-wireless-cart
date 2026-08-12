import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useCart } from '../../hooks/useCart';
import { useDispatch, useSelector } from 'react-redux';
import { toggleWishlist } from '../../store/slices/wishlistSlice';
import { useNotification } from '../../contexts/NotificationContext';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const dispatch = useDispatch();
  const { addNotification } = useNotification();

  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);

  const price = product.discount_price || product.price;
  const originalPrice = product.discount_price ? product.price : null;
  const image = product.images?.[0] || product.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop';

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, 1);
    addNotification(`Added ${product.name} to your cart`, 'success');
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    dispatch(toggleWishlist(product));
    addNotification(
      isWishlisted ? `Removed from wishlist` : `Added ${product.name} to wishlist`,
      isWishlisted ? 'info' : 'success'
    );
  };

  return (
    <div className="group glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col h-full transition-all duration-300 hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.discount_price && (
            <span className="bg-rose-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow">
              SALE
            </span>
          )}
          {product.is_featured && (
            <span className="bg-brand-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow">
              FEATURED
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all z-10 ${
            isWishlisted
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
              : 'bg-slate-950/60 text-slate-300 hover:text-white hover:bg-slate-900'
          }`}
          title="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Product Content */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-brand-400 font-semibold uppercase tracking-wider">
              {product.category_name || product.categories?.name || 'General'}
            </span>
            <div className="flex items-center gap-1 text-amber-400 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>{product.rating || '5.0'}</span>
            </div>
          </div>

          <Link to={`/product/${product.id}`} className="block group-hover:text-brand-300 transition-colors">
            <h3 className="text-base font-bold text-white line-clamp-1">{product.name}</h3>
          </Link>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-white">{formatCurrency(price)}</span>
              {originalPrice && (
                <span className="text-xs text-slate-500 line-through">{formatCurrency(originalPrice)}</span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="flex items-center gap-1.5 bg-brand-600/90 hover:bg-brand-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-all shadow-md shadow-brand-600/20 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
