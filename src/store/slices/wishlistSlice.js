import { createSlice } from '@reduxjs/toolkit';

const loadLocalWishlist = () => {
  try {
    const data = localStorage.getItem('auracart_local_wishlist');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveLocalWishlist = (items) => {
  try {
    localStorage.setItem('auracart_local_wishlist', JSON.stringify(items));
  } catch (err) {
    console.error('Failed to save wishlist:', err);
  }
};

const initialState = {
  items: loadLocalWishlist(), // Array of product objects
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const index = state.items.findIndex((item) => item.id === product.id);

      if (index > -1) {
        state.items.splice(index, 1);
      } else {
        state.items.push(product);
      }
      saveLocalWishlist(state.items);
    },

    removeFromWishlist: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.id !== productId);
      saveLocalWishlist(state.items);
    },

    clearWishlist: (state) => {
      state.items = [];
      saveLocalWishlist([]);
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
