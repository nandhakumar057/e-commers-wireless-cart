import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reviewService } from '../../services/reviewService';

export const fetchProductReviews = createAsyncThunk(
  'reviews/fetchProductReviews',
  async (productId, { rejectWithValue }) => {
    const res = await reviewService.getReviewsByProduct(productId);
    if (res.error) return rejectWithValue(res.error);
    return { productId, reviews: res.data };
  }
);

export const submitReview = createAsyncThunk(
  'reviews/submitReview',
  async (reviewPayload, { rejectWithValue }) => {
    const res = await reviewService.addReview(reviewPayload);
    if (res.error) return rejectWithValue(res.error);
    return res.data;
  }
);

const initialState = {
  reviewsByProduct: {}, // { [productId]: [] }
  loading: false,
  error: null,
};

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        state.reviewsByProduct[action.payload.productId] = action.payload.reviews;
      })
      .addCase(submitReview.fulfilled, (state, action) => {
        const prodId = action.payload.product_id;
        if (!state.reviewsByProduct[prodId]) {
          state.reviewsByProduct[prodId] = [];
        }
        state.reviewsByProduct[prodId].unshift(action.payload);
      });
  },
});

export default reviewSlice.reducer;
