import { createSlice } from '@reduxjs/toolkit';
import { adminAPI, orderAPI } from '../../api/index.js';

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: null,
    analytics: null,
    users: [],
    usersPagination: { page: 1, total: 0, pages: 1 },
    orders: [],
    ordersPagination: { page: 1, total: 0, pages: 1 },
    isLoading: false,
  },
  reducers: {
    setStats: (state, action) => {
      state.stats = action.payload;
    },
    setAnalytics: (state, action) => {
      state.analytics = action.payload;
    },
    setUsers: (state, action) => {
      state.users = action.payload.users;
      state.usersPagination = action.payload.pagination;
    },
    setOrders: (state, action) => {
      state.orders = action.payload.orders;
      state.ordersPagination = action.payload.pagination;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setStats,
  setAnalytics,
  setUsers,
  setOrders,
  setLoading,
} = adminSlice.actions;
export default adminSlice.reducer;

export const fetchDashboardStats = () => async (dispatch) => {
  const { data } = await adminAPI.dashboard();
  dispatch(setStats(data.stats));
};

export const fetchAnalytics = (days = 30) => async (dispatch) => {
  const { data } = await adminAPI.analytics(days);
  dispatch(setAnalytics(data.analytics));
};

export const fetchAdminUsers = (params = {}) => async (dispatch) => {
  const { data } = await adminAPI.users(params);
  dispatch(setUsers(data));
};

export const fetchAdminOrders = (params = {}) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await orderAPI.all(params);
    dispatch(setOrders(data));
  } catch {
    // ignore
  } finally {
    dispatch(setLoading(false));
  }
};
