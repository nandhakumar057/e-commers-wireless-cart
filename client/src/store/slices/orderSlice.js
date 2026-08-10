import { createSlice } from '@reduxjs/toolkit';
import { orderAPI } from '../../api/index.js';

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    mine: [],
    pagination: { page: 1, total: 0, pages: 1 },
    current: null,
    isLoading: false,
    placing: false,
  },
  reducers: {
    setMine: (state, action) => {
      state.mine = action.payload.orders;
      state.pagination = action.payload.pagination;
    },
    setCurrent: (state, action) => {
      state.current = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setPlacing: (state, action) => {
      state.placing = action.payload;
    },
  },
});

export const { setMine, setCurrent, setLoading, setPlacing } = orderSlice.actions;
export default orderSlice.reducer;

export const fetchMyOrders = (page = 1) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await orderAPI.mine(page);
    dispatch(setMine(data));
  } catch {} finally {
    dispatch(setLoading(false));
  }
};

export const fetchOrder = (id) => async (dispatch) => {
  try {
    const { data } = await orderAPI.get(id);
    dispatch(setCurrent(data.order));
    return data.order;
  } catch {
    return null;
  }
};
