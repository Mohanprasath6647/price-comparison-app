import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {

  const token =
    localStorage.getItem('token');

  if (token) {
    config.headers.Authorization =
      `Bearer ${token}`;
  }

  return config;
});


// ==========================
// CART API
// ==========================

export const addToCart = async (product) => {

  const res = await api.post(
    '/cart',
    product
  );

  return res.data;
};

export const getCart = async () => {

  const res = await api.get('/cart');

  return res.data;
};

export const deleteCart = async (id) => {

  const res = await api.delete(
    `/cart/${id}`
  );

  return res.data;
};

export const updateCartQty = async (id, quantity) => {

  const res = await api.put(
    `/cart/${id}`,
    { quantity }
  );

  return res.data;
};


// ==========================
// SEARCH HISTORY API
// ==========================

export const addSearchHistory = async (keyword) => {

  const res = await api.post(
    '/history',
    { keyword }
  );

  return res.data;
};

export const getSearchHistory = async () => {

  const res = await api.get('/history');

  return res.data;
};

export const deleteSearchHistory = async (id) => {
  const res = await api.delete(`/history/${id}`);
  return res.data;
};

export const clearSearchHistory = async () => {
  const res = await api.delete('/history');
  return res.data;
};

// ==========================
// PRICE ALERT API
// ==========================

export const getPriceAlerts = async () => {

  const res = await api.get(
    '/wishlist/price-alerts'
  );

  return res.data;
};
export const getNotifications = async () => {
  const res = await api.get('/notifications');
  return res.data;
};

export const markNotificationsRead = async () => {
  const res = await api.put('/notifications/read');
  return res.data;
};
export default api;