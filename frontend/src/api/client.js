import axios from 'axios';

const DEPLOYED_API_URL = 'https://pricewise-backend-five.vercel.app/api';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    DEPLOYED_API_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If running locally against localhost:5000 and local backend is offline
// OR local product search reports no shopping API configured (meta.configured === false),
// safely retry once against the deployed Vercel backend.
api.interceptors.response.use(
  async (response) => {
    const config = response.config;
    const usingLocalhost = (config?.baseURL || api.defaults.baseURL || '').includes('localhost:5000');
    const isProductSearch = String(config?.url || '').includes('/products/search');
    const localUnconfigured = response.data?.meta?.configured === false;

    if (usingLocalhost && isProductSearch && localUnconfigured && config && !config._retriedWithDeployed) {
      config._retriedWithDeployed = true;
      config.baseURL = DEPLOYED_API_URL;
      return api.request(config);
    }

    return response;
  },
  async (error) => {
    const config = error.config;
    const isNetworkError = !error.response;
    const usingLocalhost = (config?.baseURL || api.defaults.baseURL || '').includes('localhost:5000');

    if (isNetworkError && usingLocalhost && config && !config._retriedWithDeployed) {
      config._retriedWithDeployed = true;
      config.baseURL = DEPLOYED_API_URL;
      return api.request(config);
    }

    return Promise.reject(error);
  }
);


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