import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // This automatically authenticates calls to protected Express routes.
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const responseData = error.response?.data;
    const proxyUnavailable = error.response?.status === 502
      && (typeof responseData === 'string' || !responseData);

    if (proxyUnavailable || error.code === 'ERR_NETWORK') {
      return Promise.reject(new Error(
        'StudyMatch API is unavailable. Start the backend with `npm run dev` and check your .env configuration.',
      ));
    }

    return Promise.reject(error);
  },
);

export default api;