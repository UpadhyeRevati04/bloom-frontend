import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api'
});

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('bloom_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('bloom_token');
      localStorage.removeItem('bloom_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;