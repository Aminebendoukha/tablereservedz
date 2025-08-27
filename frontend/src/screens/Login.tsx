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
  Image,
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

interface LoginForm {
  email: string;
  password: string;
}

export function LoginScreen({ navigation }: any) {
  const [form, setForm] = useState<LoginForm>({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginForm>>({});
  const [isFormValid, setIsFormValid] = useState(false);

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
    const emailValid = Boolean(form.email.trim() && /\S+@\S+\.\S+/.test(form.email));
    const passwordValid = Boolean(form.password.trim() && form.password.length >= 6);
    setIsFormValid(emailValid && passwordValid);
  }, [form]);

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginForm> = {};

    // Email validation
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
      return false;
    }
    
    return true;
  };

  const handleInputChange = (field: keyof LoginForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      
      console.log('Attempting login with:', form.email);

      // For now, simulate API call
      // In real app, you would call: const response = await axios.post(`${API_BASE_URL}/api/auth/login`, form);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Simulate successful login
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
      
      Alert.alert(
        'Welcome Back! 🎉',
        'You have been logged in successfully.',
        [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to main app
              navigation.navigate('Main');
            }
          }
        ]
      );

    } catch (error: any) {
      console.error('Login error:', error);
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
      
      Alert.alert(
        'Login Failed',
        error.response?.data?.message || 'Invalid email or password. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Forgot Password',
      'Password reset functionality will be implemented soon.',
      [{ text: 'OK' }]
    );
  };

  const handleRegister = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('Register');
  };

  const handleBack = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleSocialLogin = (provider: string) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      `${provider} Login`,
      `${provider} login will be implemented soon.`,
      [{ text: 'OK' }]
    );
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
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
      { scale: Number(logoScale.value) },
      { rotate: `${logoRotation.value}deg` as `${number}deg` },
    ] as const,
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
      </Animated.View>
      <View style={styles.headerContent}>
        <Animated.View style={[styles.logoContainer, animatedLogoStyle]}>
          <Text style={styles.logo}>🍽️</Text>
        </Animated.View>
        <Text style={styles.welcomeText}>Welcome Back!</Text>
        <Text style={styles.subtitleText}>Sign in to your account</Text>
      </View>
          
      <ScrollView
        ref={scrollViewRef}
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Login Form */}
        <Animated.View style={[styles.formContainer, animatedFormStyle]}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Sign In</Text>
            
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
                clearable
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Input
                label="Password"
                placeholder="Enter your password"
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
              />
            </View>

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotPasswordContainer} onPress={handleForgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              disabled={!isFormValid}
              style={styles.loginButton}
              fullWidth
              icon={<Ionicons name="log-in" size={20} color={COLORS.white} />}
            />

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Login Buttons */}
            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialLogin('Google')}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-google" size={24} color={COLORS.error} />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialLogin('Facebook')}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-facebook" size={24} color={COLORS.info} />
                <Text style={styles.socialButtonText}>Facebook</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={styles.registerLink}>Sign Up</Text>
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
    fontWeight: '700' as const,
    marginBottom: SIZES.padding / 2,
    textAlign: 'center' as const,
  },
  subtitleText: {
    ...FONTS.body1,
    color: COLORS.white,
    opacity: 0.9,
    textAlign: 'center' as const,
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
    fontWeight: '700' as const,
    textAlign: 'center' as const,
    marginBottom: SIZES.padding * 1.5,
  },
  inputContainer: {
    marginBottom: SIZES.padding,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: SIZES.padding * 1.5,
  },
  forgotPasswordText: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600' as const,
  },
  loginButton: {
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
    fontWeight: '400' as const,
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
    fontWeight: '600' as const,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SIZES.padding * 2,
    paddingHorizontal: SIZES.padding,
  },
  registerText: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
    fontWeight: '400' as const,
  },
  registerLink: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '700' as const,
  },
});