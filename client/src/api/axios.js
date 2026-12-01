import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.PROD     //estamos en producción?
    ? 'https://studymatch-9au2.onrender.com/api'
    : 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;