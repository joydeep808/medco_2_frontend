/**
 * User Service
 * Handles user profile management API calls
 */

import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from '@utils/AxiosUtil';
import { ApiResponse } from '@interfaces/response/common';

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  dateOfBirth: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  profileImageUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

export class UserService {
  private static readonly BASE_URL = '/users';

  /**
   * Get user profile
   */
  static async getProfile(): Promise<ApiResponse<UserProfile>> {
    return getRequest<UserProfile>(`${this.BASE_URL}/profile`);
  }

  /**
   * Update user profile
   */
  static async updateProfile(
    data: UpdateProfileRequest,
  ): Promise<ApiResponse<UserProfile>> {
    return putRequest<UserProfile, UpdateProfileRequest>(
      `${this.BASE_URL}/profile`,
      data,
    );
  }

  /**
   * Upload profile image
   */
  static async uploadProfileImage(
    file: FormData,
  ): Promise<ApiResponse<{ imageUrl: string }>> {
    return postRequest<{ imageUrl: string }, FormData>(
      `${this.BASE_URL}/profile/image`,
      file,
    );
  }

  /**
   * Delete account
   */
  static async deleteAccount(): Promise<ApiResponse<null>> {
    return deleteRequest<null>(`${this.BASE_URL}/account`);
  }
}

export default UserService;
