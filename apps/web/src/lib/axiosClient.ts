import axios from 'axios';
import { tokenStorage } from './tokenStorage';

/**
 * Platform-agnostic Axios HTTP Client Config
 */
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token if present
axiosClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Attempt token refresh on 401 before clearing session
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint = originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          const res = await axios.post(`${axiosClient.defaults.baseURL}/auth/refresh`, { refreshToken });
          const { accessToken, refreshToken: newRefresh } = res.data.data;
          tokenStorage.setAccessToken(accessToken);
          if (newRefresh) tokenStorage.setRefreshToken(newRefresh);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return axiosClient(originalRequest);
        } catch {
          // Refresh failed — clear session below
        }
      }
      tokenStorage.clearAll();
      if (typeof window !== 'undefined' && !['/login', '/register'].includes(window.location.pathname)) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);
