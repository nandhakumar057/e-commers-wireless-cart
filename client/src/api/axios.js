import axios from 'axios';
import { store } from '../store/index.js';
import { logout, setCredentials } from '../store/slices/authSlice.js';

// Strip any trailing slash so VITE_API_URL=http://localhost:5002/ (or with /api already)
// always resolves to a clean <origin>/api without double slashes.
const apiOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const baseURL = apiOrigin ? `${apiOrigin}/api` : '/api';

export const api = axios.create({
  baseURL,
  withCredentials: true, // refresh token cookie
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let queue = [];

const flushQueue = (error) => {
  queue.forEach((p) => (error ? p.reject(error) : p.resolve()));
  queue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // 401 → try to refresh once
    if (status === 401 && !original._retry && !original.url.includes('/auth/login') && !original.url.includes('/auth/refresh')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        }).then(() => api(original));
      }

      original._retry = true;
      isRefreshing = true;
      try {
        const { data } = await axios.post(
          `${baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        store.dispatch(setCredentials({ accessToken: data.accessToken, user: data.user }));
        flushQueue();
        return api(original);
      } catch (refreshError) {
        flushQueue(refreshError);
        store.dispatch(logout());
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const msg = error?.response?.data?.message;
  if (msg) return msg;
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?';
  return error?.message || fallback;
};
