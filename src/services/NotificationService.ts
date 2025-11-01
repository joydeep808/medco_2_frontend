/**
 * Notification Service
 * Handles notification-related API calls
 */

import { getRequest, postRequest, deleteRequest } from '@utils/AxiosUtil';
import { ApiResponse, PaginatedResponse } from '@interfaces/response/common';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'ORDER_UPDATE' | 'DELIVERY_UPDATE' | 'PROMOTION' | 'SYSTEM' | 'PAYMENT';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

export class NotificationService {
  private static readonly BASE_URL = '/notifications';

  /**
   * Get notifications
   */
  static async getNotifications(
    page: number = 0,
    size: number = 20,
    unreadOnly: boolean = false,
  ): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      unreadOnly: unreadOnly.toString(),
    });

    return getRequest<PaginatedResponse<Notification>>(
      `${this.BASE_URL}?${params.toString()}`,
    );
  }

  /**
   * Get unread count
   */
  static async getUnreadCount(): Promise<ApiResponse<number>> {
    return getRequest<number>(`${this.BASE_URL}/unread-count`);
  }

  /**
   * Mark notifications as read
   */
  static async markAsRead(
    notificationIds: number[],
  ): Promise<ApiResponse<null>> {
    return postRequest<null, { notificationIds: number[] }>(
      `${this.BASE_URL}/mark-read`,
      { notificationIds },
    );
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(): Promise<ApiResponse<null>> {
    return postRequest<null, {}>(`${this.BASE_URL}/mark-all-read`, {});
  }

  /**
   * Delete notification
   */
  static async deleteNotification(
    notificationId: number,
  ): Promise<ApiResponse<null>> {
    return deleteRequest<null>(`${this.BASE_URL}/${notificationId}`);
  }

  /**
   * Register device token for push notifications
   */
  static async registerDeviceToken(
    deviceToken: string,
    deviceType: 'ANDROID' | 'IOS' | 'WEB',
    deviceModel?: string,
  ): Promise<ApiResponse<null>> {
    return postRequest<
      null,
      {
        deviceToken: string;
        deviceType: string;
        deviceModel?: string;
      }
    >('/auth/register-device-token', {
      deviceToken,
      deviceType,
      deviceModel,
    });
  }

  /**
   * Get FCM token (placeholder for when Firebase is integrated)
   * Returns a mock token for now
   */
  static async getFCMToken(): Promise<string | null> {
    try {
      // TODO: Implement actual Firebase FCM token retrieval
      // import messaging from '@react-native-firebase/messaging';
      // const token = await messaging().getToken();
      // return token;

      // For now, return a mock token for testing
      console.log('FCM not configured yet. Using mock token.');
      return null;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  /**
   * Request notification permissions
   */
  static async requestNotificationPermission(): Promise<boolean> {
    try {
      // TODO: Implement actual Firebase permission request
      // import messaging from '@react-native-firebase/messaging';
      // const authStatus = await messaging().requestPermission();
      // const enabled =
      //   authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      //   authStatus === messaging.AuthorizationStatus.PROVISIONAL;
      // return enabled;

      console.log('Notification permissions not configured yet.');
      return true; // Mock permission granted
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }
}

export default NotificationService;
