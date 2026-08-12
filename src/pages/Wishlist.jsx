import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { removeFromWishlist, clearWishlist } from '../store/slices/wishlistSlice';
import { useCart } from '../hooks/useCart';
import { useNotification } from '../contexts/NotificationContext';
import { formatCurrency } from '../utils/formatters';
import { Heart, ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';

const Wishlist = () => {
  const dispatch = useDispatch();
  const { addItem } = useCart();
  const { addNotification } = useNotification();
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const handleMoveToCart = (product) => {
    addItem(product, 1);
    dispatch(removeFromWishlist(product.id));
    addNotification(`Moved ${product.name} to your shopping bag`, 'success');
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-rose-500 mx-auto">
          <Heart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-extrabold text-white">Your Wishlist is Empty</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Save your favorite luxury tech, wearables, and fashion items here to review or purchase later.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand-600/30"
        >
          <span>Discover Products</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Saved Wishlist</h1>
          <p className="text-xs text-slate-400">Items saved for future acquisition ({wishlistItems.length})</p>
        </div>

        <button
          onClick={() => dispatch(clearWishlist())}
          className="text-xs font-semibold text-rose-400 hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-4 h-4" /> Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistItems.map((product) => {
          const price = product.discount_price || product.price;
          const image = product.images?.[0] || product.image_url;

          return (
            <div key={product.id} className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between p-5 space-y-4">
              <div className="space-y-3">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900">
                  <img src={image} alt={product.name} className="w-full h-full object-cover" />
                  <button
                    onClick={() => dispatch(removeFromWishlist(product.id))}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{product.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="text-lg font-extrabold text-white">{formatCurrency(price)}</div>

                <button
                  onClick={() => handleMoveToCart(product)}
                  className="w-full flex items-center justify-center gap-2 bg-brand-600/90 hover:bg-brand-500 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Move to Cart</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Wishlist;
