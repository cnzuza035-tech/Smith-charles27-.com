import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
};

export const accountsAPI = {
  getAccounts: () => api.get('/accounts/'),
  addAccount: (accountData) => api.post('/accounts/', accountData),
  updateAccount: (accountId, accountData) => api.put(`/accounts/${accountId}`, accountData),
  deleteAccount: (accountId) => api.delete(`/accounts/${accountId}`),
};

export const botsAPI = {
  getBots: () => api.get('/bots/'),
  createBot: (botData) => api.post('/bots/', botData),
  updateBot: (botId, botData) => api.put(`/bots/${botId}`, botData),
  toggleBot: (botId) => api.post(`/bots/${botId}/toggle`),
  deleteBot: (botId) => api.delete(`/bots/${botId}`),
};

export const analyticsAPI = {
  getAnalytics: (accountId, days = 30) => api.get(`/analytics/${accountId}?days=${days}`),
  getDashboardAnalytics: () => api.get('/analytics/dashboard'),
};

export default api;