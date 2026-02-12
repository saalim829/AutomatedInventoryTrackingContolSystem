import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Only redirect to login on 401 if user is actually logged in (has token)
    // Don't redirect during login attempts (401 is expected for wrong credentials)
    if (error.response?.status === 401 && error.config?.url !== '/auth/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth API
export const login = async (username, password) => {
  return await api.post('/auth/login', { username, password });
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// User API
export const getUsers = async () => {
  return await api.get('/users');
};

export const createUser = async (userData) => {
  return await api.post('/auth/register', userData);
};

export const updateUser = async (userId, userData) => {
  return await api.put(`/users/${userId}`, userData);
};

export const deleteUser = async (userId) => {
  return await api.delete(`/users/${userId}`);
};

// Product API
export const getProducts = async () => {
  return await api.get('/products');
};

export const getProduct = async (productId) => {
  return await api.get(`/products/${productId}`);
};

export const createProduct = async (productData) => {
  return await api.post('/products', productData);
};

export const updateProduct = async (productId, productData) => {
  return await api.put(`/products/${productId}`, productData);
};

export const deleteProduct = async (productId) => {
  return await api.delete(`/products/${productId}`);
};

export const searchProducts = async (keyword) => {
  return await api.get(`/products/search?q=${keyword}`);
};

export const getLowStockProducts = async () => {
  return await api.get('/products/low-stock');
};

export const updateStock = async (productId, data) => {
  return await api.put(`/products/${productId}/stock`, data);
};

// Sales API
export const createSale = async (saleData) => {
  return await api.post('/sales', saleData);
};

export const getSales = async (limit = 100) => {
  return await api.get(`/sales?limit=${limit}`);
};

export const getSale = async (saleId) => {
  return await api.get(`/sales/${saleId}`);
};

export const getSaleByBill = async (billNumber) => {
  return await api.get(`/sales/bill/${billNumber}`);
};

export const getSalesByDateRange = async (startDate, endDate) => {
  return await api.get(`/sales/date-range?start_date=${startDate}&end_date=${endDate}`);
};

export const getSalesReport = async (startDate, endDate) => {
  const params = startDate && endDate ? `?start_date=${startDate}&end_date=${endDate}` : '';
  return await api.get(`/sales/report${params}`);
};

// Dashboard API
export const getDashboardStats = async () => {
  return await api.get('/dashboard');
};

export default api;
