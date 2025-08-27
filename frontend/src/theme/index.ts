import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const COLORS = {
  // Primary Colors - Modern Orange
  primary: '#FF6B35',
  primaryLight: '#FF8A65',
  primaryDark: '#E64A19',
  primaryGradient: ['#FF6B35', '#FF8A65'],
  
  // Secondary Colors - Modern Teal
  secondary: '#4ECDC4',
  secondaryLight: '#80CBC4',
  secondaryDark: '#26A69A',
  secondaryGradient: ['#4ECDC4', '#80CBC4'],
  
  // Accent Colors - Modern Yellow
  accent: '#FFD93D',
  accentLight: '#FFE082',
  accentDark: '#FFB300',
  accentGradient: ['#FFD93D', '#FFE082'],
  
  // Neutral Colors - Modern Grays
  white: '#FFFFFF',
  black: '#000000',
  gray: '#9E9E9E',
  lightGray: '#F8F9FA',
  darkGray: '#424242',
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  
  // Status Colors - Modern Palette
  success: '#10B981',
  successLight: '#34D399',
  successDark: '#059669',
  warning: '#F59E0B',
  warningLight: '#FBBF24',
  warningDark: '#D97706',
  error: '#EF4444',
  errorLight: '#F87171',
  errorDark: '#DC2626',
  info: '#3B82F6',
  infoLight: '#60A5FA',
  infoDark: '#2563EB',
  
  // Background Colors
  background: '#FAFAFA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  surfaceVariant: '#F8F9FA',
  
  // Text Colors
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textDisabled: '#D1D5DB',
  textInverse: '#FFFFFF',
  
  // Border Colors
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  borderDark: '#D1D5DB',
  
  // Shadow Colors
  shadow: 'rgba(0, 0, 0, 0.08)',
  shadowMedium: 'rgba(0, 0, 0, 0.12)',
  shadowDark: 'rgba(0, 0, 0, 0.16)',
  shadowColored: 'rgba(255, 107, 53, 0.15)',
};

export const SIZES = {
  // Global sizes
  base: 8,
  font: 14,
  radius: 12,
  radiusSmall: 8,
  radiusMedium: 16,
  radiusLarge: 24,
  padding: 16,
  margin: 16,
  
  // Font sizes - Modern Scale
  largeTitle: 48,
  h1: 32,
  h2: 24,
  h3: 20,
  h4: 18,
  body1: 16,
  body2: 14,
  body3: 12,
  body4: 10,
  caption: 11,
  
  // App dimensions
  width,
  height,
  
  // Component sizes
  buttonHeight: 48,
  inputHeight: 56,
  cardPadding: 20,
  sectionSpacing: 24,
};

export const FONTS = {
  largeTitle: { 
    fontSize: SIZES.largeTitle, 
    lineHeight: 56,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  h1: { 
    fontSize: SIZES.h1, 
    lineHeight: 40,
    fontWeight: '700' as const,
    letterSpacing: -0.25,
  },
  h2: { 
    fontSize: SIZES.h2, 
    lineHeight: 32,
    fontWeight: '600' as const,
    letterSpacing: -0.25,
  },
  h3: { 
    fontSize: SIZES.h3, 
    lineHeight: 28,
    fontWeight: '600' as const,
    letterSpacing: -0.25,
  },
  h4: { 
    fontSize: SIZES.h4, 
    lineHeight: 24,
    fontWeight: '600' as const,
    letterSpacing: -0.25,
  },
  body1: { 
    fontSize: SIZES.body1, 
    lineHeight: 24,
    fontWeight: '400' as const,
    letterSpacing: 0.15,
  },
  body2: { 
    fontSize: SIZES.body2, 
    lineHeight: 20,
    fontWeight: '400' as const,
    letterSpacing: 0.25,
  },
  body3: { 
    fontSize: SIZES.body3, 
    lineHeight: 16,
    fontWeight: '400' as const,
    letterSpacing: 0.4,
  },
  body4: { 
    fontSize: SIZES.body4, 
    lineHeight: 14,
    fontWeight: '400' as const,
    letterSpacing: 0.5,
  },
  caption: { 
    fontSize: SIZES.caption, 
    lineHeight: 16,
    fontWeight: '400' as const,
    letterSpacing: 0.4,
  },
};

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  light: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: COLORS.shadowMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  dark: {
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  colored: {
    shadowColor: COLORS.shadowColored,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  button: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
};

export const ANIMATIONS = {
  // Timing functions
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  
  // Durations
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
  
  // Spring configurations
  spring: {
    tension: 100,
    friction: 8,
    mass: 1,
  },
  springLight: {
    tension: 50,
    friction: 7,
    mass: 0.8,
  },
  springHeavy: {
    tension: 200,
    friction: 20,
    mass: 1.2,
  },
  springBouncy: {
    tension: 300,
    friction: 10,
    mass: 0.8,
  },
  
  // Stagger delays
  stagger: 50,
  staggerFast: 25,
  staggerSlow: 100,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const LAYOUT = {
  // Screen breakpoints
  screenPadding: SIZES.padding,
  screenMargin: SIZES.margin,
  
  // Card layouts
  cardPadding: SIZES.cardPadding,
  cardSpacing: SIZES.sectionSpacing,
  
  // List layouts
  listItemSpacing: 12,
  listSectionSpacing: 24,
  
  // Form layouts
  formSpacing: 20,
  inputSpacing: 16,
  
  // Button layouts
  buttonSpacing: 12,
  buttonGroupSpacing: 8,
};

export default {
  COLORS,
  SIZES,
  FONTS,
  SHADOWS,
  ANIMATIONS,
  SPACING,
  BORDER_RADIUS,
  LAYOUT,
};
