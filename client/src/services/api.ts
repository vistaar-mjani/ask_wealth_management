import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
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
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth service
export const authService = {
  getLoginUrl: async () => {
    const response = await api.get('/auth/login');
    return response.data.loginUrl;
  },

  handleCallback: async (code: string) => {
    const response = await api.post('/auth/callback', { code });
    return response.data;
  },

  verifyToken: async (token: string) => {
    const response = await api.get('/auth/verify', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  }
};

// User service
export const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data: { name?: string }) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  getUsers: async (params?: { page?: number; limit?: number; role?: string; search?: string }) => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  updateUserRole: async (userId: number, role: string) => {
    const response = await api.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  updateUserStatus: async (userId: number) => {
    const response = await api.put(`/users/${userId}/status`);
    return response.data;
  }
};

// Protected API service
export const protectedService = {
  getDashboard: async () => {
    const response = await api.get('/api/dashboard');
    return response.data;
  },

  getPortfolio: async () => {
    const response = await api.get('/api/portfolio');
    return response.data;
  },

  getTransactions: async () => {
    const response = await api.get('/api/transactions');
    return response.data;
  },

  getAnalytics: async () => {
    const response = await api.get('/api/analytics');
    return response.data;
  },

  getAdminStats: async () => {
    const response = await api.get('/api/admin/stats');
    return response.data;
  },

  getFeatures: async () => {
    const response = await api.get('/api/features');
    return response.data;
  }
};
