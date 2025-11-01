/**
 * Device Token Store
 * Manages device token registration state using Zustand
 */

import { create } from 'zustand';

interface DeviceTokenState {
  isRegistered: boolean;
  deviceToken: string | null;
  setRegistered: (isRegistered: boolean) => void;
  setDeviceToken: (token: string | null) => void;
  clearDeviceToken: () => void;
}

export const useDeviceTokenStore = create<DeviceTokenState>(set => ({
  isRegistered: false,
  deviceToken: null,
  setRegistered: (isRegistered: boolean) => set({ isRegistered }),
  setDeviceToken: (token: string | null) => set({ deviceToken: token }),
  clearDeviceToken: () => set({ isRegistered: false, deviceToken: null }),
}));

export default useDeviceTokenStore;
