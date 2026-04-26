import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token') || localStorage.getItem('b2c_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401 && window.location.pathname !== '/login' && window.location.pathname !== '/admin/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      localStorage.removeItem('b2c_token');
      localStorage.removeItem('b2c_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

export default api;
