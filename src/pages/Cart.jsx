import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatters';
import CartSummary from '../components/cart/CartSummary';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';

const Cart = () => {
  const { items, updateQty, removeItem, clearAll, itemCount } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-extrabold text-white">Your Shopping Cart is Empty</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Look like you haven't added any items to your bag yet. Explore our latest flagship audio, watches, and accessories.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand-600/30"
        >
          <span>Explore Shop</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Shopping Bag</h1>
          <p className="text-xs text-slate-400">Review your selected items ({itemCount})</p>
        </div>

        <button
          onClick={clearAll}
          className="text-xs font-semibold text-rose-400 hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-4 h-4" /> Clear All Items
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Item Rows */}
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ product, quantity }) => {
            const price = product.discount_price || product.price;
            const image = product.images?.[0] || product.image_url;

            return (
              <div
                key={product.id}
                className="glass-panel p-4 sm:p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-6"
              >
                <img
                  src={image}
                  alt={product.name}
                  className="w-24 h-24 rounded-xl object-cover bg-slate-900 shrink-0"
                />

                <div className="flex-1 space-y-1 text-center sm:text-left w-full">
                  <span className="text-[11px] font-semibold text-brand-400 uppercase tracking-wider">
                    {product.category_name || 'Item'}
                  </span>
                  <h3 className="text-base font-bold text-white line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-slate-400">{formatCurrency(price)} each</p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-1.5">
                  <button
                    onClick={() => updateQty(product.id, quantity - 1)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold w-6 text-center text-white">{quantity}</span>
                  <button
                    onClick={() => updateQty(product.id, quantity + 1)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center gap-4 text-right">
                  <span className="text-base font-extrabold text-white">
                    {formatCurrency(price * quantity)}
                  </span>
                  <button
                    onClick={() => removeItem(product.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors pt-2"
          >
            <ArrowLeft className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <CartSummary />
        </div>
      </div>
    </div>
  );
};

export default Cart;
