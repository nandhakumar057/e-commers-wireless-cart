import { api } from './axios.js';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  profile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const productAPI = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  related: (id) => api.get(`/products/related/${id}`),
  featured: () => api.get('/products/featured'),
  filterMeta: () => api.get('/products/filters/meta'),
  create: (data) => {
    if (data instanceof FormData) return api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    return api.post('/products', data);
  },
  update: (id, data) => {
    if (data instanceof FormData) return api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    return api.put(`/products/${id}`, data);
  },
  remove: (id) => api.delete(`/products/${id}`),
  updateStock: (id, quantity, operation) => api.patch(`/products/${id}/stock`, { quantity, operation }),
};

export const categoryAPI = {
  list: (all = false) => api.get('/categories', { params: { all } }),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const cartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1, variant = null) => api.post('/cart', { productId, quantity, variant }),
  update: (productId, data) => api.put(`/cart/${productId}`, data),
  remove: (productId) => api.delete(`/cart/${productId}`),
  clear: () => api.delete('/cart'),
};

export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  toggle: (productId) => api.post('/wishlist', { productId }),
  remove: (productId) => api.delete(`/wishlist/${productId}`),
  moveToCart: (productId) => api.post(`/wishlist/${productId}/move-to-cart`),
};

export const orderAPI = {
  create: (data) => api.post('/orders', data),
  mine: (page = 1) => api.get('/orders/mine', { params: { page } }),
  get: (id) => api.get(`/orders/${id}`),
  cancel: (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
  invoice: (id) => api.get(`/orders/${id}/invoice`),
  all: (params) => api.get('/orders', { params }),
  updateStatus: (id, status, note) => api.put(`/orders/${id}/status`, { status, note }),
};

export const paymentAPI = {
  createOrder: (amount, orderId) => api.post('/payment/create-order', { amount, orderId }),
  verify: (data) => api.post('/payment/verify', data),
  failed: (orderId, error) => api.post('/payment/failed', { orderId, error }),
};

export const reviewAPI = {
  list: (productId) => api.get(`/reviews/product/${productId}`),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  remove: (id) => api.delete(`/reviews/${id}`),
  adminAll: () => api.get('/reviews/admin/all'),
  moderate: (id) => api.patch(`/reviews/${id}/moderate`),
};

export const couponAPI = {
  validate: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }),
  all: () => api.get('/coupons'),
  create: (data) => api.post('/coupons', data),
  update: (id, data) => api.put(`/coupons/${id}`, data),
  remove: (id) => api.delete(`/coupons/${id}`),
};

export const userAPI = {
  addresses: () => api.get('/users/addresses'),
  addAddress: (data) => api.post('/users/addresses', data),
  updateAddress: (id, data) => api.put(`/users/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  setDefaultAddress: (id) => api.put(`/users/addresses/${id}/default`),
  notifications: () => api.get('/users/notifications'),
  markNotificationsRead: () => api.put('/users/notifications/read'),
};

export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  dashboardExtras: () => api.get('/admin/dashboard/extras'),
  analytics: (days = 30) => api.get('/admin/analytics', { params: { days } }),
  overview: () => api.get('/admin/overview'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
};
