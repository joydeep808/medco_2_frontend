/**
 * Register Screen
 * Simple OTP-based registration
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Card,
  Column,
  Row,
  Input,
  Button,
  Heading2,
  BodyText,
  colors,
  spacing,
  borderRadius,
  shadows,
} from '@components';
import { navigate } from '@utils/NavigationUtils';
import AuthService from '@services/AuthService';
import { useDeviceToken } from '../../hooks/useDeviceToken';

export const RegisterScreen: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: '',
    otp: '',
  });
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const { registerDeviceToken } = useDeviceToken();

  useEffect(() => {
    let interval: number;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSendOtp = async () => {
    Keyboard.dismiss();

    const newErrors = { name: '', email: '', phone: '', otp: '' };

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some(error => error !== '')) {
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.generateOtp(formData.phone);
      if (response.success) {
        setOtpSent(true);
        setResendTimer(30);
        Alert.alert('OTP Sent', 'Please check your phone for the OTP');
      } else {
        Alert.alert('Error', response.message || 'Failed to send OTP');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    Keyboard.dismiss();

    if (!otp) {
      setErrors(prev => ({ ...prev, otp: 'OTP is required' }));
      return;
    }

    if (otp.length !== 6) {
      setErrors(prev => ({ ...prev, otp: 'Please enter a valid 6-digit OTP' }));
      return;
    }

    setLoading(true);
    try {
      // TODO: Implement actual registration with OTP verification
      const response = await AuthService.loginWithOtp(formData.phone, otp);
      if (response.success) {
        // Register device token for push notifications
        registerDeviceToken().catch((error: any) => {
          console.error('Failed to register device token:', error);
          // Don't block registration if device token registration fails
        });

        Alert.alert('Success', 'Registration successful!', [
          { text: 'OK', onPress: () => navigate('HomeScreen') },
        ]);
      } else {
        Alert.alert('Error', response.message || 'Registration failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    try {
      const response = await AuthService.generateOtp(formData.phone);
      if (response.success) {
        setResendTimer(30);
        Alert.alert('OTP Sent', 'New OTP has been sent to your phone');
      } else {
        Alert.alert('Error', response.message || 'Failed to resend OTP');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginNavigation = () => {
    navigate('LoginScreen');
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
                <Heading2 style={styles.title}>Create Account</Heading2>
                <BodyText style={styles.subtitle}>
                  {otpSent
                    ? 'Enter the 6-digit OTP sent to your phone'
                    : 'Sign up to get started with MedCo'}
                </BodyText>
              </View>

              {/* Form Card */}
              <Card style={styles.formCard}>
                <Column gap="xl">
                  {/* Basic Info */}
                  <Input
                    label="Full Name"
                    placeholder="Your full name"
                    value={formData.name}
                    onChangeText={value => handleInputChange('name', value)}
                    errorText={errors.name}
                    state={errors.name ? 'error' : 'default'}
                    editable={!otpSent}
                  />

                  <Input
                    label="Email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChangeText={value => handleInputChange('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    errorText={errors.email}
                    state={errors.email ? 'error' : 'default'}
                    editable={!otpSent}
                  />

                  <View>
                    <Input
                      label="Phone Number"
                      placeholder="10-digit mobile number"
                      value={formData.phone}
                      onChangeText={value => handleInputChange('phone', value)}
                      keyboardType="phone-pad"
                      maxLength={10}
                      errorText={errors.phone}
                      state={errors.phone ? 'error' : 'default'}
                      editable={!otpSent}
                    />
                    {otpSent && (
                      <Button
                        title="Change Details"
                        variant="ghost"
                        size="sm"
                        onPress={() => {
                          setOtpSent(false);
                          setOtp('');
                          setErrors({
                            name: '',
                            email: '',
                            phone: '',
                            otp: '',
                          });
                          setResendTimer(0);
                        }}
                        style={styles.changeBtn}
                      />
                    )}
                  </View>

                  {/* OTP Input */}
                  {otpSent && (
                    <>
                      <Input
                        label="Enter OTP"
                        placeholder="6-digit code"
                        value={otp}
                        onChangeText={text => {
                          const numericText = text
                            .replace(/[^0-9]/g, '')
                            .slice(0, 6);
                          setOtp(numericText);
                          if (errors.otp)
                            setErrors(prev => ({ ...prev, otp: '' }));
                        }}
                        keyboardType="number-pad"
                        maxLength={6}
                        errorText={errors.otp}
                        state={errors.otp ? 'error' : 'default'}
                        autoFocus
                      />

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
                          disabled={resendTimer > 0 || loading}
                        />
                      </View>
                    </>
                  )}

                  {/* Action Button */}
                  <Button
                    title={
                      loading
                        ? otpSent
                          ? 'Verifying...'
                          : 'Sending OTP...'
                        : otpSent
                        ? 'Verify & Sign Up'
                        : 'Send OTP'
                    }
                    onPress={otpSent ? handleRegister : handleSendOtp}
                    loading={loading}
                    disabled={loading}
                    fullWidth
                    size="lg"
                  />
                </Column>
              </Card>

              {/* Login Link */}
              <View style={styles.loginContainer}>
                <BodyText style={styles.loginText}>
                  Already have an account?
                </BodyText>
                <Button
                  title="Sign In"
                  variant="ghost"
                  size="md"
                  onPress={handleLoginNavigation}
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
  changeBtn: {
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
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
    gap: spacing.xs,
  },
  loginText: {
    fontSize: 15,
    color: colors.light.textSecondary,
  },
});

export default RegisterScreen;
