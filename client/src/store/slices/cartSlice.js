import { createSlice } from '@reduxjs/toolkit';
import { cartAPI } from '../../api/index.js';
import { finalPrice } from '../../utils/helpers.js';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    savedForLater: [],
    isLoading: false,
    lastUpdated: null,
  },
  reducers: {
    setCart: (state, action) => {
      const { items = [], savedForLater = [] } = action.payload;
      state.items = items;
      state.savedForLater = savedForLater;
      state.lastUpdated = Date.now();
    },
    clearCart: (state) => {
      state.items = [];
      state.savedForLater = [];
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCart, clearCart, setLoading } = cartSlice.actions;
export default cartSlice.reducer;

// Selectors
export const selectCartSummary = (state) => {
  const items = state.cart.items || [];
  const subtotal = items.reduce((sum, i) => sum + finalPrice(i.product) * i.quantity, 0);
  return { count: items.reduce((sum, i) => sum + i.quantity, 0), subtotal };
};

// Thunks
export const fetchCart = () => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await cartAPI.get();
    dispatch(setCart(data));
  } catch {} finally {
    dispatch(setLoading(false));
  }
};

export const addToCart = (productId, quantity = 1, variant = null) => async (dispatch) => {
  const { data } = await cartAPI.add(productId, quantity, variant);
  dispatch(setCart(data));
  return data;
};

export const updateCartItem = (productId, payload) => async (dispatch) => {
  const { data } = await cartAPI.update(productId, payload);
  dispatch(setCart(data));
};

export const removeCartItem = (productId) => async (dispatch) => {
  const { data } = await cartAPI.remove(productId);
  dispatch(setCart(data));
};

export const clearCartAction = () => async (dispatch) => {
  await cartAPI.clear();
  dispatch(clearCart());
};
