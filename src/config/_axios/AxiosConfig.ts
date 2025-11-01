import tokenStore from '@store/TokenStore';
import { removeToken, setToken } from '@store/AuthStore';
import { showErrorToast } from '@components/Toast/ToastManager';
import { resetAndNavigateUnsafe } from '@utils/NavigationUtils';
import { TokenValidator } from '@utils/TokenValidator';
import axios, { AxiosError } from 'axios';

export const apiInstance = axios.create({
  baseURL: 'http://192.168.31.67:3005/api/v1',
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (error?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

// Request interceptor to add auth token (only for protected routes)
apiInstance.interceptors.request.use(
  async config => {
    // List of endpoints that don't require authentication
    const publicEndpoints = [
      '/auth/login',
      '/auth/register',
      '/auth/verify-otp',
      '/auth/resend-otp',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/refresh',
      '/public',
    ];

    const isPublicEndpoint = publicEndpoints.some(endpoint =>
      config.url?.includes(endpoint),
    );

    if (isPublicEndpoint) {
      return config;
    }

    const token = tokenStore.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // const refreshToken = tokenStore.getRefreshToken();
    // if (!refreshToken) {
    //   return Promise.reject("")
    // }

    // const response = await axios.get(
    //   `${apiInstance.defaults.baseURL}/auth/refresh?refreshToken=${refreshToken}`,
    //   { headers: { 'Content-Type': 'application/json' } },
    // );

    // if (response.status !== 200) {
    //   return Promise.reject("")
    // }
    // const { accessToken, refreshToken: newRefreshToken } =
    //   response.data.data;
    // tokenStore.setTokens(accessToken, newRefreshToken);
    // setToken(accessToken);
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);




apiInstance.interceptors.response.use(
  response => {

    return response.data;
  },
  async (error: AxiosError) => {

    const originalRequest = error.config as any;


    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiInstance(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = tokenStore.getRefreshToken();

      if (!refreshToken || !TokenValidator.isRefreshTokenValid()) {
        // No valid refresh token, redirect to login
        processQueue(error, null);
        removeToken();
        showErrorToast('Session expired. Please login again.');
        resetAndNavigateUnsafe('LoginScreen');
        return Promise.reject(error);
      }
      if (!refreshToken) {
        processQueue(error, null);
        return Promise.reject(error);
      }
      const response = await axios.get(
        `${apiInstance.defaults.baseURL}/auth/refresh?refreshToken=${refreshToken}`,
        { headers: { 'Content-Type': 'application/json' } },
      );
      console.log("refreshing token", response)

      const { accessToken, refreshToken: newRefreshToken } =
        response.data.data;


      tokenStore.setTokens(accessToken, newRefreshToken);
      setToken(accessToken);


      // Retry original request
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
      }
    }

    return Promise.reject(error);
  },
);
