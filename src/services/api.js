import axios from 'axios';
import { toast } from 'react-toastify';

const BASE_URL =  'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor: attach JWT ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 / errors ───────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
};

// ── Accounts ─────────────────────────────────────────────────────────────────
export const accountsAPI = {
  getAll: () => api.get('/accounts'),
  getOne: (uuid) => api.get(`/accounts/${uuid}`),
  create: (data) => api.post('/accounts', data),
  update: (uuid, data) => api.put(`/accounts/${uuid}`, data),
  delete: (uuid) => api.delete(`/accounts/${uuid}`),
};

// ── Transactions ──────────────────────────────────────────────────────────────
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getOne: (uuid) => api.get(`/transactions/${uuid}`),
  create: (data) => api.post('/transactions', data),
  update: (uuid, data) => api.put(`/transactions/${uuid}`, data),
  delete: (uuid) => api.delete(`/transactions/${uuid}`),
  getSummary: (params) => api.get('/transactions/summary', { params }),
};

// ── Budgets ───────────────────────────────────────────────────────────────────
export const budgetsAPI = {
  getAll: () => api.get('/budgets'),
  getOne: (uuid) => api.get(`/budgets/${uuid}`),
  create: (data) => api.post('/budgets', data),
  delete: (uuid) => api.delete(`/budgets/${uuid}`),
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
};

export default api;
