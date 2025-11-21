import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'react-hot-toast';
import { API_BASE_URL, apiUrl } from '@/config/api';

// Create axios instance with base configuration
// In development, baseURL will be relative (/api/v1) to use Vite proxy
// In production, it will use the full API_BASE_URL
const axiosInstance = axios.create({
  baseURL: import.meta.env.DEV ? '/api/v1' : `${API_BASE_URL}/api/v1`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          // Use the same base URL logic as the axios instance
          // In dev: use relative URL to leverage Vite proxy
          // In prod: use full URL from API_BASE_URL
          const refreshUrl = import.meta.env.DEV 
            ? '/api/v1/auth/refresh' 
            : apiUrl('/api/v1/auth/refresh');
          const response = await axios.post(refreshUrl, {
            refreshToken,
          });

          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }

          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response) {
      const responseData = error.response.data as any;
      const errorMessage = responseData?.error?.message || 
                          responseData?.message || 
                          'An error occurred';
      
      // Don't show toast for certain endpoints
      const silentEndpoints = ['/auth/login', '/auth/register'];
      const isSilent = silentEndpoints.some(endpoint => 
        originalRequest.url?.includes(endpoint)
      );

      if (!isSilent) {
        toast.error(errorMessage);
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;

