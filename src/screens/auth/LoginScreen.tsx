/**
 * Login Screen
 * Simple OTP-based authentication
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BodyText,
  Heading2,
  Button,
  Card,
  Column,
  spacing,
  colors,
  borderRadius,
  shadows,
  Input,
} from '@components';
import AuthService from '@services/AuthService';
import { navigate } from '@utils/NavigationUtils';
import { useDeviceToken } from '../../hooks/useDeviceToken';

export const LoginScreen: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const { registerDeviceToken } = useDeviceToken();

  // Timer for resend OTP
  useEffect(() => {
    let interval: number;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const handlePhoneChange = (text: string) => {
    // Remove any non-numeric characters
    const numericText = text.replace(/[^0-9]/g, '');
    setPhone(numericText);
    if (phoneError) setPhoneError('');
  };

  const handleOtpChange = (text: string) => {
    // Remove any non-numeric characters and limit to 6 digits
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 6);
    setOtp(numericText);
    if (otpError) setOtpError('');
  };

  const handleGenerateOtp = async () => {
    // Dismiss keyboard
    Keyboard.dismiss();

    // Reset errors
    setPhoneError('');

    // Validation
    if (!phone) {
      setPhoneError('Phone number is required');
      return;
    }

    if (!validatePhone(phone)) {
      setPhoneError('Please enter a valid 10-digit phone number');
      return;
    }

    setIsLoading(true);

    try {
      const response = await AuthService.generateOtp(phone);
      if (response.success) {
        setOtpSent(true);
        setResendTimer(30); // 30 seconds timer
        Alert.alert('OTP Sent', 'Please check your phone for the OTP');
      } else {
        Alert.alert('Error', response.message || 'Failed to send OTP');
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to send OTP. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    // Dismiss keyboard
    Keyboard.dismiss();

    // Reset errors
    setOtpError('');

    // Validation
    if (!otp) {
      setOtpError('OTP is required');
      return;
    }

    if (otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);

    try {
      const response = await AuthService.loginWithOtp(phone, otp);
      console.log(response);
      if (response.success && response.data) {
        // AuthService already handles token storage and user state

        // Register device token for push notifications
        registerDeviceToken().catch((error: any) => {
          console.error('Failed to register device token:', error);
          // Don't block login if device token registration fails
        });

        // Navigate to home screen
        navigate('HomeScreen');
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid OTP');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Error', error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    setIsLoading(true);
    try {
      const response = await AuthService.generateOtp(phone);
      console.log(response);
      if (response.success) {
        setResendTimer(30);
        Alert.alert('OTP Sent', 'New OTP has been sent to your phone');
      } else {
        Alert.alert('Error', response.message || 'Failed to resend OTP');
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to resend OTP. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = () => {
    navigate('Register');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Header */}
              <View style={styles.header}>
                <Heading2 style={styles.title}>Welcome to MedCo</Heading2>
                <BodyText style={styles.subtitle}>
                  {otpSent
                    ? 'Enter the 6-digit OTP sent to your phone'
                    : 'Login with your phone number'}
                </BodyText>
              </View>

              {/* Form Card */}
              <Card style={styles.formCard}>
                <Column gap="xl">
                  {/* Phone Input */}
                  <View>
                    <Input
                      label="Phone Number"
                      value={phone}
                      onChangeText={handlePhoneChange}
                      placeholder="10-digit mobile number"
                      keyboardType="phone-pad"
                      maxLength={10}
                      errorText={phoneError}
                      state={phoneError ? 'error' : 'default'}
                      editable={!otpSent}
                    />
                    {otpSent && (
                      <Button
                        title="Change Number"
                        variant="ghost"
                        size="sm"
                        onPress={() => {
                          setOtpSent(false);
                          setOtp('');
                          setOtpError('');
                          setResendTimer(0);
                        }}
                        style={styles.changeNumberBtn}
                      />
                    )}
                  </View>

                  {/* OTP Input - Only show when OTP is sent */}
                  {otpSent && (
                    <>
                      <Input
                        label="Enter OTP"
                        value={otp}
                        onChangeText={handleOtpChange}
                        placeholder="6-digit code"
                        keyboardType="number-pad"
                        maxLength={6}
                        errorText={otpError}
                        state={otpError ? 'error' : 'default'}
                        autoFocus
                      />

                      {/* Resend OTP */}
                      <View style={styles.resendContainer}>
                        <BodyText style={styles.resendText}>
                          Didn't receive the code?
                        </BodyText>
                        <Button
                          title={
                            resendTimer > 0
                              ? `Resend in ${resendTimer}s`
                              : 'Resend OTP'
                          }
                          variant="ghost"
                          size="sm"
                          onPress={handleResendOtp}
                          disabled={resendTimer > 0 || isLoading}
                        />
                      </View>
                    </>
                  )}

                  {/* Action Button */}
                  <Button
                    title={
                      isLoading
                        ? otpSent
                          ? 'Verifying...'
                          : 'Sending OTP...'
                        : otpSent
                        ? 'Verify & Login'
                        : 'Send OTP'
                    }
                    onPress={otpSent ? handleLogin : handleGenerateOtp}
                    loading={isLoading}
                    disabled={isLoading}
                    fullWidth
                    size="lg"
                  />
                </Column>
              </Card>

              {/* Sign Up Link */}
              <View style={styles.signupContainer}>
                <BodyText style={styles.signupText}>
                  Don't have an account?
                </BodyText>
                <Button
                  title="Sign Up"
                  variant="ghost"
                  size="md"
                  onPress={handleSignUp}
                />
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.md,
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary[600],
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
    color: colors.light.textSecondary,
    lineHeight: 24,
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  changeNumberBtn: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: -spacing.sm,
  },
  resendText: {
    fontSize: 14,
    color: colors.light.textSecondary,
  },
  signupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
    gap: spacing.xs,
  },
  signupText: {
    fontSize: 15,
    color: colors.light.textSecondary,
  },
});

export default LoginScreen;
