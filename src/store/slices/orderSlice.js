import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderService } from '../../services/orderService';

export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (userId, { rejectWithValue }) => {
    const res = await orderService.getOrders(userId);
    if (res.error) return rejectWithValue(res.error);
    return res.data;
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId, { rejectWithValue }) => {
    const res = await orderService.getOrderById(orderId);
    if (res.error) return rejectWithValue(res.error);
    return res.data;
  }
);

export const createNewOrder = createAsyncThunk(
  'orders/createNewOrder',
  async (orderPayload, { rejectWithValue }) => {
    const res = await orderService.createOrder(orderPayload);
    if (res.error) return rejectWithValue(res.error);
    return res.data;
  }
);

export const updateStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    const res = await orderService.updateOrderStatus(orderId, status);
    if (res.error) return rejectWithValue(res.error);
    return { orderId, status };
  }
);

const initialState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchUserOrders
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchOrderById
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.selectedOrder = action.payload;
      })
      // createNewOrder
      .addCase(createNewOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload);
        state.selectedOrder = action.payload;
      })
      // updateStatus
      .addCase(updateStatus.fulfilled, (state, action) => {
        const match = state.orders.find((o) => o.id === action.payload.orderId);
        if (match) match.status = action.payload.status;
        if (state.selectedOrder?.id === action.payload.orderId) {
          state.selectedOrder.status = action.payload.status;
        }
      });
  },
});

export const { clearSelectedOrder } = orderSlice.actions;
export default orderSlice.reducer;
