
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import axios from 'axios';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

const { width, height } = Dimensions.get('window');

interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export function RegisterScreen({ navigation }: any) {
  const [form, setForm] = useState<RegisterForm>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<RegisterForm>>({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(30);
  const formOpacity = useSharedValue(0);
  const formTranslateY = useSharedValue(50);
  const logoScale = useSharedValue(0.8);
  const logoRotation = useSharedValue(0);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Start animations
    headerOpacity.value = withTiming(1, { duration: 800 });
    headerTranslateY.value = withSpring(0, ANIMATIONS.spring);
    
    logoScale.value = withSpring(1, ANIMATIONS.springBouncy);
    logoRotation.value = withSpring(360, ANIMATIONS.springBouncy);
    
    formOpacity.value = withDelay(300, withTiming(1, { duration: 600 }));
    formTranslateY.value = withDelay(300, withSpring(0, ANIMATIONS.spring));
  }, []);

  useEffect(() => {
    // Validate form in real-time
    const firstNameValid = Boolean(form.firstName.trim().length >= 2);
    const lastNameValid = Boolean(form.lastName.trim().length >= 2);
    const emailValid = Boolean(form.email.trim() && /\S+@\S+\.\S+/.test(form.email));
    const phoneValid = Boolean(form.phone.trim() && /^\+?[\d\s\-\(\)]{8,}$/.test(form.phone));
    const passwordValid = Boolean(form.password.length >= 6);
    const confirmPasswordValid = Boolean(form.password === form.confirmPassword && form.confirmPassword.length > 0);
    
    setIsFormValid(firstNameValid && lastNameValid && emailValid && phoneValid && passwordValid && confirmPasswordValid);
  }, [form]);

  useEffect(() => {
    // Calculate password strength
    let strength = 0;
    if (form.password.length >= 6) strength += 1;
    if (form.password.length >= 8) strength += 1;
    if (/(?=.*[a-z])/.test(form.password)) strength += 1;
    if (/(?=.*[A-Z])/.test(form.password)) strength += 1;
    if (/(?=.*\d)/.test(form.password)) strength += 1;
    if (/(?=.*[!@#$%^&*])/.test(form.password)) strength += 1;
    
    setPasswordStrength(strength);
  }, [form.password]);

  const validateForm = (): boolean => {
    const newErrors: Partial<RegisterForm> = {};

    // First Name validation
    if (!form.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (form.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    // Last Name validation
    if (!form.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (form.lastName.length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    // Email validation
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]{8,}$/.test(form.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Password validation
    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (passwordStrength < 3) {
      newErrors.password = 'Password is too weak. Include uppercase, lowercase, numbers, and symbols';
    }

    // Confirm Password validation
    if (!form.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
      return false;
    }
    
    return true;
  };

  const handleInputChange = (field: keyof RegisterForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      
      console.log('Attempting registration with:', form.email);

      // For now, simulate API call
      // In real app, you would call: const response = await axios.post(`${API_BASE_URL}/api/auth/register`, form);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate successful registration
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
      
      Alert.alert(
        'Account Created! 🎉',
        'Your account has been created successfully! Please check your email to verify your account.',
        [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to login
              navigation.navigate('Login');
            }
          }
        ]
      );

    } catch (error: any) {
      console.error('Registration error:', error);
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
      
      Alert.alert(
        'Registration Failed',
        error.response?.data?.message || 'Registration failed. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleLogin = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('Login');
  };

  const handleSocialRegister = (provider: string) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      `${provider} Registration`,
      `${provider} registration will be implemented soon.`,
      [{ text: 'OK' }]
    );
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return COLORS.error;
    if (passwordStrength <= 4) return COLORS.warning;
    return COLORS.success;
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 4) return 'Medium';
    return 'Strong';
  };

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const animatedFormStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formTranslateY.value }],
  }));

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotation.value}deg` },
    ],
  }));

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark, COLORS.primaryLight]}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <Animated.View style={[styles.header, animatedHeaderStyle]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Animated.View style={[styles.logoContainer, animatedLogoStyle]}>
            <Text style={styles.logo}>🍽️</Text>
          </Animated.View>
          
          <Text style={styles.welcomeText}>Join Us!</Text>
          <Text style={styles.subtitleText}>Create your account</Text>
        </View>
      </Animated.View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Register Form */}
        <Animated.View style={[styles.formContainer, animatedFormStyle]}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Sign Up</Text>
            
            {/* Name Row */}
            <View style={styles.nameRow}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Input
                  label="First Name"
                  placeholder="Enter first name"
                  value={form.firstName}
                  onChangeText={(value) => handleInputChange('firstName', value)}
                  autoCapitalize="words"
                  error={errors.firstName}
                  leftIcon={<Ionicons name="person" size={20} color={COLORS.textSecondary} />}
                  required
                />
              </View>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Input
                  label="Last Name"
                  placeholder="Enter last name"
                  value={form.lastName}
                  onChangeText={(value) => handleInputChange('lastName', value)}
                  autoCapitalize="words"
                  error={errors.lastName}
                  leftIcon={<Ionicons name="person" size={20} color={COLORS.textSecondary} />}
                  required
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Input
                label="Email Address"
                placeholder="Enter your email"
                value={form.email}
                onChangeText={(value) => handleInputChange('email', value)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                error={errors.email}
                leftIcon={<Ionicons name="mail" size={20} color={COLORS.textSecondary} />}
                required
                clearable
              />
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Input
                label="Phone Number"
                placeholder="Enter phone number"
                value={form.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                keyboardType="phone-pad"
                error={errors.phone}
                leftIcon={<Ionicons name="call" size={20} color={COLORS.textSecondary} />}
                required
                clearable
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Input
                label="Password"
                placeholder="Create a password"
                value={form.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry={!showPassword}
                error={errors.password}
                leftIcon={<Ionicons name="lock-closed" size={20} color={COLORS.textSecondary} />}
                rightIcon={
                  <TouchableOpacity onPress={togglePasswordVisibility}>
                    <Ionicons 
                      name={showPassword ? "eye-off" : "eye"} 
                      size={20} 
                      color={COLORS.textSecondary} 
                    />
                  </TouchableOpacity>
                }
                required
                helperText={form.password ? `Password strength: ${getPasswordStrengthText()}` : undefined}
              />
              
              {/* Password Strength Indicator */}
              {form.password && (
                <View style={styles.passwordStrengthContainer}>
                  <View style={styles.strengthBar}>
                    <View 
                      style={[
                        styles.strengthFill, 
                        { 
                          width: `${(passwordStrength / 6) * 100}%`,
                          backgroundColor: getPasswordStrengthColor()
                        }
                      ]} 
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChangeText={(value) => handleInputChange('confirmPassword', value)}
                secureTextEntry={!showConfirmPassword}
                error={errors.confirmPassword}
                leftIcon={<Ionicons name="lock-closed" size={20} color={COLORS.textSecondary} />}
                rightIcon={
                  <TouchableOpacity onPress={toggleConfirmPasswordVisibility}>
                    <Ionicons 
                      name={showConfirmPassword ? "eye-off" : "eye"} 
                      size={20} 
                      color={COLORS.textSecondary} 
                    />
                  </TouchableOpacity>
                }
                required
              />
            </View>

            {/* Terms and Conditions */}
            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By signing up, you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>

            {/* Register Button */}
            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              disabled={!isFormValid}
              style={styles.registerButton}
              fullWidth
              icon={<Ionicons name="person-add" size={20} color={COLORS.white} />}
            />

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or sign up with</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Register Buttons */}
            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialRegister('Google')}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-google" size={24} color={COLORS.error} />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialRegister('Facebook')}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-facebook" size={24} color={COLORS.info} />
                <Text style={styles.socialButtonText}>Facebook</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.45,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: SIZES.padding,
    paddingBottom: SIZES.padding * 2,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SIZES.padding,
    ...SHADOWS.light,
  },
  headerContent: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SIZES.padding,
    ...SHADOWS.medium,
  },
  logo: {
    fontSize: 40,
  },
  welcomeText: {
    ...FONTS.h1,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: SIZES.padding / 2,
    textAlign: 'center',
  },
  subtitleText: {
    ...FONTS.body1,
    color: COLORS.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: SIZES.padding * 2,
  },
  formContainer: {
    paddingHorizontal: SIZES.padding,
    marginTop: -SIZES.padding,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SIZES.padding * 1.5,
    ...SHADOWS.dark,
  },
  formTitle: {
    ...FONTS.h2,
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SIZES.padding * 1.5,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.padding,
    gap: SIZES.padding,
  },
  inputContainer: {
    marginBottom: SIZES.padding,
  },
  halfWidth: {
    flex: 1,
  },
  passwordStrengthContainer: {
    marginTop: 8,
    marginLeft: SIZES.padding,
  },
  strengthBar: {
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  termsContainer: {
    marginBottom: SIZES.padding * 1.5,
  },
  termsText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  registerButton: {
    marginBottom: SIZES.padding * 1.5,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.padding * 1.5,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    marginHorizontal: SIZES.padding,
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SIZES.padding,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.padding,
    paddingHorizontal: SIZES.padding,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  socialButtonText: {
    ...FONTS.body3,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SIZES.padding * 2,
    paddingHorizontal: SIZES.padding,
  },
  loginText: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
  },
  loginLink: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
