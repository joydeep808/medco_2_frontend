# Device Token Registration Setup

## Overview

Device token registration has been implemented for push notifications. The system automatically registers the device token when users log in or sign up.

## What's Implemented

### 1. NotificationService (`src/services/NotificationService.ts`)

Added methods for:

- `registerDeviceToken()` - Registers device token with backend
- `getFCMToken()` - Gets FCM token (placeholder for Firebase integration)
- `requestNotificationPermission()` - Requests notification permissions

### 2. DeviceTokenStore (`src/store/DeviceTokenStore.ts`)

Zustand store for managing device token state:

- `isRegistered` - Registration status
- `deviceToken` - Current FCM token
- `setRegistered()` - Update registration status
- `setDeviceToken()` - Store FCM token
- `clearDeviceToken()` - Clear on logout

### 3. useDeviceToken Hook (`src/hooks/useDeviceToken.ts`)

A custom hook that manages device token registration:

- Automatically checks if token is already registered
- Requests notification permissions
- Registers token with backend
- Uses Zustand for state management
- Provides `clearDeviceToken()` for logout

### 4. Login & Registration Screens

Both screens now automatically register device tokens after successful authentication:

- **LoginScreen**: Registers token after OTP verification
- **RegisterScreen**: Registers token after account creation
- Non-blocking: If token registration fails, login/signup still succeeds

### 5. Logout Flow

The `removeToken()` function in AuthStore now clears device token registration status from Zustand store, ensuring fresh registration on next login.

## Firebase Setup (TODO)

To enable actual push notifications, you need to:

### 1. Install Firebase

```bash
npm install @react-native-firebase/app @react-native-firebase/messaging
```

### 2. Configure Firebase

- Add `google-services.json` (Android) to `android/app/`
- Add `GoogleService-Info.plist` (iOS) to `ios/`
- Update `android/build.gradle` and `ios/Podfile`

### 3. Update NotificationService

Uncomment the Firebase code in:

- `getFCMToken()` method
- `requestNotificationPermission()` method

### 4. Add Notification Handlers

Create handlers for:

- Foreground notifications
- Background notifications
- Notification tap events

## API Endpoint

The device token is sent to:

```
POST /auth/register-device-token
Headers: Authorization: Bearer {token}
Body: {
  "deviceToken": "fcm_device_token",
  "deviceType": "ANDROID" | "IOS" | "WEB",
  "deviceModel": "Device model name"
}
```

## Testing

Currently, the system uses mock tokens for testing. Once Firebase is configured:

1. Login/Register in the app
2. Check console logs for "Device token registered successfully"
3. Verify token is stored in backend
4. Test push notifications from backend

## Notes

- Device token registration is non-blocking - authentication succeeds even if registration fails
- Registration status is managed via Zustand store (no AsyncStorage needed)
- Token is cleared on logout for security
- Works on both Android and iOS (once Firebase is configured)
- All state management uses Zustand for consistency with your app architecture
