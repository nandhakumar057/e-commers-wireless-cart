import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    const res = await authService.login({ email, password });
    if (res.error) return rejectWithValue(res.error);
    return res.user;
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ email, password, fullName, role }, { rejectWithValue }) => {
    const res = await authService.register({ email, password, fullName, role });
    if (res.error) return rejectWithValue(res.error);
    return res.user;
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
});

export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  return await authService.getCurrentUser();
});

const initialState = {
  user: JSON.parse(localStorage.getItem('auracart_mock_user')) || null,
  isAuthenticated: Boolean(localStorage.getItem('auracart_mock_user')),
  role: JSON.parse(localStorage.getItem('auracart_mock_user'))?.role || 'customer',
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    updateUserProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.role = action.payload?.role || 'customer';
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.role = action.payload?.role || 'customer';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.role = 'customer';
      })
      // Check Auth
      .addCase(checkAuth.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
          state.role = action.payload.role || 'customer';
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      });
  },
});

export const { clearAuthError, updateUserProfile } = authSlice.actions;
export default authSlice.reducer;
