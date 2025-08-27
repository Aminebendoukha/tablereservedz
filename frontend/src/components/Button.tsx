import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS } from '../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
  rounded?: boolean;
  noShadow?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = false,
  rounded = false,
  noShadow = false,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const pressed = useSharedValue(false);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    pressed.value = true;
    scale.value = withSpring(0.96, ANIMATIONS.spring);
    opacity.value = withTiming(0.9, { duration: ANIMATIONS.fast });
    
    // Haptic feedback
    if (!disabled && !loading) {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    pressed.value = false;
    scale.value = withSpring(1, ANIMATIONS.spring);
    opacity.value = withTiming(1, { duration: ANIMATIONS.fast });
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      borderRadius: rounded ? BORDER_RADIUS.full : BORDER_RADIUS.lg,
      ...(noShadow ? SHADOWS.none : SHADOWS.button),
    };

    const sizeStyles = {
      small: { 
        paddingHorizontal: SIZES.padding, 
        paddingVertical: 8, 
        minHeight: 36,
        gap: 6,
      },
      medium: { 
        paddingHorizontal: SIZES.padding * 1.5, 
        paddingVertical: 12, 
        minHeight: 48,
        gap: 8,
      },
      large: { 
        paddingHorizontal: SIZES.padding * 2, 
        paddingVertical: 16, 
        minHeight: 56,
        gap: 10,
      },
    };

    const variantStyles = {
      primary: {
        backgroundColor: disabled ? COLORS.gray300 : COLORS.primary,
        borderWidth: 0,
      },
      secondary: {
        backgroundColor: disabled ? COLORS.gray300 : COLORS.secondary,
        borderWidth: 0,
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: disabled ? COLORS.gray300 : COLORS.primary,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderWidth: 0,
      },
      danger: {
        backgroundColor: disabled ? COLORS.gray300 : COLORS.error,
        borderWidth: 0,
      },
      success: {
        backgroundColor: disabled ? COLORS.gray300 : COLORS.success,
        borderWidth: 0,
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...(fullWidth && { width: '100%' }),
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontWeight: '600' as const,
      textAlign: 'center',
    };

    const sizeStyles = {
      small: { ...FONTS.body3 },
      medium: { ...FONTS.body2 },
      large: { ...FONTS.body1 },
    };

    const variantStyles = {
      primary: { color: COLORS.white },
      secondary: { color: COLORS.white },
      outline: { color: disabled ? COLORS.gray400 : COLORS.primary },
      ghost: { color: disabled ? COLORS.gray400 : COLORS.primary },
      danger: { color: COLORS.white },
      success: { color: COLORS.white },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
    };
  };

  const getIconStyle = (): ViewStyle => {
    const sizeStyles = {
      small: { width: 16, height: 16 },
      medium: { width: 18, height: 18 },
      large: { width: 20, height: 20 },
    };
    return sizeStyles[size];
  };

  return (
    <AnimatedTouchable
      style={[getButtonStyle(), animatedStyle, style]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={1}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.white}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={getIconStyle()}>
              {icon}
            </View>
          )}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <View style={getIconStyle()}>
              {icon}
            </View>
          )}
        </>
      )}
    </AnimatedTouchable>
  );
};
