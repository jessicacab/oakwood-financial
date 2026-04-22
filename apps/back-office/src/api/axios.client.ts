import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/private';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends the better-auth session cookie automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — redirect to login on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);
