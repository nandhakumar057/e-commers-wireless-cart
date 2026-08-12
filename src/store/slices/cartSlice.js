import { createSlice } from '@reduxjs/toolkit';

const loadLocalCart = () => {
  try {
    const data = localStorage.getItem('auracart_local_cart');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveLocalCart = (items) => {
  try {
    localStorage.setItem('auracart_local_cart', JSON.stringify(items));
  } catch (err) {
    console.error('Failed to save cart:', err);
  }
};

const calculateTotals = (items, appliedCoupon) => {
  const subtotal = items.reduce((sum, item) => {
    const price = item.product.discount_price || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const tax = subtotal * 0.08; // 8% Tax
  const shippingFee = subtotal > 150 || items.length === 0 ? 0 : 15.0; // Free shipping over $150
  
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discount = (subtotal * appliedCoupon.value) / 100;
    } else {
      discount = appliedCoupon.value;
    }
  }

  const total = Math.max(0, subtotal + tax + shippingFee - discount);

  return { subtotal, tax, shippingFee, discount, total };
};

const initialItems = loadLocalCart();
const initialTotals = calculateTotals(initialItems, null);

const initialState = {
  items: initialItems, // Array of { product, quantity }
  isDrawerOpen: false,
  appliedCoupon: null,
  subtotal: initialTotals.subtotal,
  tax: initialTotals.tax,
  shippingFee: initialTotals.shippingFee,
  discount: initialTotals.discount,
  total: initialTotals.total,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const existingIndex = state.items.findIndex((item) => item.product.id === product.id);

      if (existingIndex > -1) {
        state.items[existingIndex].quantity += quantity;
      } else {
        state.items.push({ product, quantity });
      }

      saveLocalCart(state.items);
      const totals = calculateTotals(state.items, state.appliedCoupon);
      Object.assign(state, totals);
    },

    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.product.id !== productId);
      saveLocalCart(state.items);
      const totals = calculateTotals(state.items, state.appliedCoupon);
      Object.assign(state, totals);
    },

    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((i) => i.product.id === productId);
      if (item) {
        item.quantity = Math.max(1, quantity);
        saveLocalCart(state.items);
        const totals = calculateTotals(state.items, state.appliedCoupon);
        Object.assign(state, totals);
      }
    },

    applyCoupon: (state, action) => {
      state.appliedCoupon = action.payload;
      const totals = calculateTotals(state.items, state.appliedCoupon);
      Object.assign(state, totals);
    },

    removeCoupon: (state) => {
      state.appliedCoupon = null;
      const totals = calculateTotals(state.items, null);
      Object.assign(state, totals);
    },

    clearCart: (state) => {
      state.items = [];
      state.appliedCoupon = null;
      saveLocalCart([]);
      const totals = calculateTotals([], null);
      Object.assign(state, totals);
    },

    toggleCartDrawer: (state) => {
      state.isDrawerOpen = !state.isDrawerOpen;
    },

    setCartDrawerOpen: (state, action) => {
      state.isDrawerOpen = action.payload;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
  toggleCartDrawer,
  setCartDrawerOpen,
} = cartSlice.actions;

export default cartSlice.reducer;
