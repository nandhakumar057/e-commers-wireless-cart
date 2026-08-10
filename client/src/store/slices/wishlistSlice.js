import { createSlice } from '@reduxjs/toolkit';
import { wishlistAPI } from '../../api/index.js';

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    isLoading: false,
  },
  reducers: {
    setWishlist: (state, action) => {
      state.items = action.payload || [];
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setWishlist, setLoading } = wishlistSlice.actions;
export default wishlistSlice.reducer;

export const fetchWishlist = () => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await wishlistAPI.get();
    dispatch(setWishlist(data.wishlist));
  } catch {} finally {
    dispatch(setLoading(false));
  }
};

export const toggleWishlist = (productId) => async (dispatch, getState) => {
  const { data } = await wishlistAPI.toggle(productId);
  const items = getState().wishlist.items;
  dispatch(
    setWishlist(
      data.added
        ? items.some((p) => p._id === productId)
          ? items
          : [...items, { _id: productId }]
        : items.filter((p) => p._id !== productId)
    )
  );
  return data;
};

export const removeWishlistItem = (productId) => async (dispatch, getState) => {
  await wishlistAPI.remove(productId);
  dispatch(setWishlist(getState().wishlist.items.filter((p) => p._id !== productId)));
};
