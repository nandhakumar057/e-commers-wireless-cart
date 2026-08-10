import { createSlice } from '@reduxjs/toolkit';
import { authAPI } from '../../api/index.js';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    accessToken: null,
    isLoading: false,
    isAuthenticated: false,
  },
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = Boolean(action.payload.accessToken);
    },
    setUser(state, action) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
    },
    setLoading(state, action) {
      state.isLoading = action.payload;
    },
  },
});

export const { setCredentials, setUser, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;

// Thunks
export const loginUser = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await authAPI.login(credentials);
    dispatch(setCredentials(data));
    return { success: true };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Login failed' };
  } finally {
    dispatch(setLoading(false));
  }
};

export const registerUser = (userData) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await authAPI.register(userData);
    dispatch(setCredentials(data));
    return { success: true };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Registration failed' };
  } finally {
    dispatch(setLoading(false));
  }
};

export const logoutUser = () => async (dispatch) => {
  try {
    await authAPI.logout();
  } catch {}
  dispatch(logout());
};

export const fetchProfile = () => async (dispatch) => {
  try {
    const { data } = await authAPI.profile();
    dispatch(setUser(data.user));
    return data.user;
  } catch {
    return null;
  }
};
