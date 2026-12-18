import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Automatically attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Helper: turn any error into a readable message
export const getErrorMessage = (err) =>
  err.response?.data?.message || 'Cannot reach the server. Is it running?';

export default api;