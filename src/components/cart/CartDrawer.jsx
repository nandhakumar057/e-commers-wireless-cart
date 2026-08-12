import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';

const CartDrawer = () => {
  const { isDrawerOpen, setDrawerOpen, items, updateQty, removeItem, total, itemCount } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col z-10 text-slate-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div className="flex items-center gap-2 font-bold text-white text-lg">
                <ShoppingBag className="w-5 h-5 text-brand-400" />
                <span>Your Cart ({itemCount})</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Your cart is empty</h4>
                    <p className="text-xs text-slate-400 mt-1">Explore our catalog to discover premium items.</p>
                  </div>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                items.map(({ product, quantity }) => {
                  const price = product.discount_price || product.price;
                  const image = product.images?.[0] || product.image_url;

                  return (
                    <div key={product.id} className="flex gap-4 p-3 rounded-xl glass-card border border-slate-800">
                      <img
                        src={image}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover bg-slate-950 shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between gap-2">
                          <h5 className="text-xs font-bold text-white line-clamp-1">{product.name}</h5>
                          <button
                            onClick={() => removeItem(product.id)}
                            className="text-slate-500 hover:text-rose-400 transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="text-xs font-bold text-brand-300">{formatCurrency(price)}</span>

                          <div className="flex items-center gap-2 bg-slate-950 rounded-lg p-1 border border-slate-800">
                            <button
                              onClick={() => updateQty(product.id, quantity - 1)}
                              className="p-0.5 text-slate-400 hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{quantity}</span>
                            <button
                              onClick={() => updateQty(product.id, quantity + 1)}
                              className="p-0.5 text-slate-400 hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer & Checkout Action */}
            {items.length > 0 && (
              <div className="p-5 border-t border-slate-800 space-y-4 bg-slate-950/60">
                <div className="flex justify-between items-center text-sm font-bold text-white">
                  <span>Subtotal</span>
                  <span className="text-brand-300 text-lg">{formatCurrency(total)}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full py-3 rounded-xl border border-slate-700 text-center text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    View Cart Page
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl text-xs transition-all shadow-md shadow-brand-600/30"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
