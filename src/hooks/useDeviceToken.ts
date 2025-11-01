/**
 * Device Token Hook
 * Manages device token registration for push notifications using Zustand
 */

import { useState } from 'react';
import { Platform } from 'react-native';
import NotificationService from '@services/NotificationService';
import { useDeviceTokenStore } from '@store/DeviceTokenStore';

export const useDeviceToken = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    isRegistered,
    deviceToken,
    setRegistered,
    setDeviceToken,
    clearDeviceToken,
  } = useDeviceTokenStore();

  /**
   * Register device token with backend
   */
  const registerDeviceToken = async (): Promise<boolean> => {
    try {
      setIsLoading(true);

      // Check if already registered in this session
      if (isRegistered && deviceToken) {
        console.log('Device token already registered');
        return true;
      }

      // Request notification permissions
      const hasPermission =
        await NotificationService.requestNotificationPermission();
      if (!hasPermission) {
        console.log('Notification permission denied');
        return false;
      }

      // Get FCM token
      const fcmToken = await NotificationService.getFCMToken();
      if (!fcmToken) {
        console.log('No FCM token available');
        // Don't fail registration if FCM is not configured yet
        setRegistered(true);
        return true;
      }

      // Get device info
      const deviceType = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';
      const deviceModel = Platform.OS === 'ios' ? 'iPhone' : 'Android Device';

      // Register with backend
      const response = await NotificationService.registerDeviceToken(
        fcmToken,
        deviceType,
        deviceModel,
      );

      if (response.success) {
        console.log('Device token registered successfully');
        setDeviceToken(fcmToken);
        setRegistered(true);
        return true;
      } else {
        console.error('Failed to register device token:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Error registering device token:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isRegistered,
    isLoading,
    deviceToken,
    registerDeviceToken,
    clearDeviceToken,
  };
};

export default useDeviceToken;
