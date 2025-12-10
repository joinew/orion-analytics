import axios from 'axios';

// 개발 모드에서는 Vite proxy 사용, 프로덕션에서는 절대 URL 사용
const API_BASE_URL = import.meta.env.MODE === 'development'
  ? ''
  : (import.meta.env.VITE_API_URL || 'http://localhost:3006');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
});

// Request interceptor - auto-add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      window.location.href = 'http://localhost:3006/login.html';
    }
    return Promise.reject(error);
  }
);

export default api;
