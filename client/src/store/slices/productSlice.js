import { createSlice } from '@reduxjs/toolkit';
import { productAPI } from '../../api/index.js';

const productSlice = createSlice({
  name: 'products',
  initialState: {
    shop: {
      products: [],
      pagination: { page: 1, total: 0, pages: 1 },
      isLoading: false,
    },
    featured: [],
    filterMeta: { brands: [], categories: [] },
    admin: {
      products: [],
      pagination: { page: 1, total: 0, pages: 1 },
      isLoading: false,
    },
  },
  reducers: {
    setShopProducts: (state, action) => {
      state.shop.products = action.payload.products;
      state.shop.pagination = action.payload.pagination;
    },
    setShopLoading: (state, action) => {
      state.shop.isLoading = action.payload;
    },
    setFeatured: (state, action) => {
      state.featured = action.payload;
    },
    setFilterMeta: (state, action) => {
      state.filterMeta = action.payload;
    },
    setAdminProducts: (state, action) => {
      state.admin.products = action.payload.products;
      state.admin.pagination = action.payload.pagination;
    },
    setAdminLoading: (state, action) => {
      state.admin.isLoading = action.payload;
    },
  },
});

export const {
  setShopProducts,
  setShopLoading,
  setFeatured,
  setFilterMeta,
  setAdminProducts,
  setAdminLoading,
} = productSlice.actions;
export default productSlice.reducer;

export const fetchShopProducts = (params) => async (dispatch) => {
  dispatch(setShopLoading(true));
  try {
    const { data } = await productAPI.list(params);
    dispatch(setShopProducts(data));
    return data;
  } catch {
    return null;
  } finally {
    dispatch(setShopLoading(false));
  }
};

export const fetchFeatured = () => async (dispatch) => {
  try {
    const { data } = await productAPI.featured();
    dispatch(setFeatured(data.products));
  } catch {}
};

export const fetchFilterMeta = () => async (dispatch) => {
  try {
    const { data } = await productAPI.filterMeta();
    dispatch(setFilterMeta(data));
  } catch {}
};

export const fetchAdminProducts = (params = {}) => async (dispatch) => {
  dispatch(setAdminLoading(true));
  try {
    const { data } = await productAPI.list({ ...params, limit: 12, includeInactive: 'true' });
    dispatch(setAdminProducts(data));
    return data;
  } catch {
    return null;
  } finally {
    dispatch(setAdminLoading(false));
  }
};
