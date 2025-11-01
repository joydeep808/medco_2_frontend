import { TokenValidator } from '@utils/TokenValidator';
import { showErrorToast } from '@components/Toast/ToastManager';
import { removeToken } from '@store/AuthStore';
import { resetAndNavigateUnsafe } from '@utils/NavigationUtils';
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from '@utils/AxiosUtil';
import { ApiResponse } from '@interfaces/response/common';

/**
 * Enhanced API service that validates tokens before making requests
 */
export class ApiService {
  /**
   * List of endpoints that don't require authentication
   */
  private static readonly publicEndpoints = [
    '/auth/login',
    '/auth/register',
    '/auth/verify-otp',
    '/auth/resend-otp',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/auth/refresh',
    '/public',
  ];

  /**
   * Check if endpoint is public (doesn't require authentication)
   */
  private static isPublicEndpoint(url: string): boolean {
    return this.publicEndpoints.some(endpoint => url.includes(endpoint));
  }

  /**
   * Check if user is authenticated and tokens are valid
   */
  private static async validateAuthentication(url: string): Promise<boolean> {
    // Skip validation for public endpoints
    if (this.isPublicEndpoint(url)) {
      return true;
    }

    // Check if access token is valid
    if (TokenValidator.isAccessTokenValid()) {
      return true;
    }

    // Check if refresh token is valid
    if (!TokenValidator.isRefreshTokenValid()) {
      // No valid tokens, redirect to login
      removeToken();
      showErrorToast('Session expired. Please login again.');
      resetAndNavigateUnsafe('LoginScreen');
      return false;
    }

    // Token refresh will be handled by axios interceptor
    return true;
  }

  /**
   * Enhanced GET request with token validation
   */
  static async get<T>(url: string): Promise<ApiResponse<T>> {
    const isAuthenticated = await this.validateAuthentication(url);
    if (!isAuthenticated) {
      return {
        success: false,
        message: 'Authentication required',
        data: null as unknown as T,
        requestId: '',
        timestamp: '',
        version: '',
      };
    }

    return getRequest<T>(url);
  }

  /**
   * Enhanced POST request with token validation
   */
  static async post<T, D = any>(url: string, data: D): Promise<ApiResponse<T>> {
    const isAuthenticated = await this.validateAuthentication(url);
    if (!isAuthenticated) {
      return {
        success: false,
        message: 'Authentication required',
        data: null as unknown as T,
        requestId: '',
        timestamp: '',
        version: '',
      };
    }

    return postRequest<T, D>(url, data);
  }

  /**
   * Enhanced PUT request with token validation
   */
  static async put<T, D = any>(url: string, data: D): Promise<ApiResponse<T>> {
    const isAuthenticated = await this.validateAuthentication(url);
    if (!isAuthenticated) {
      return {
        success: false,
        message: 'Authentication required',
        data: null as unknown as T,
        requestId: '',
        timestamp: '',
        version: '',
      };
    }

    return putRequest<T, D>(url, data);
  }

  /**
   * Enhanced DELETE request with token validation
   */
  static async delete<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const isAuthenticated = await this.validateAuthentication(url);
    if (!isAuthenticated) {
      return {
        success: false,
        message: 'Authentication required',
        data: null as unknown as T,
        requestId: '',
        timestamp: '',
        version: '',
      };
    }

    return deleteRequest<T>(url, data);
  }

  /**
   * Get token expiry information
   */
  static getTokenInfo() {
    const accessToken = TokenValidator.isAccessTokenValid();
    const refreshToken = TokenValidator.isRefreshTokenValid();

    return {
      hasValidAccessToken: accessToken,
      hasValidRefreshToken: refreshToken,
      isAuthenticated: accessToken || refreshToken,
    };
  }
}
