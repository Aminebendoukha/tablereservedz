import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS } from '../theme';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  success?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
  helperText?: string;
  required?: boolean;
  clearable?: boolean;
  onClear?: () => void;
}

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedView = Animated.createAnimatedComponent(View);

export const Input: React.FC<InputProps> = ({
  label,
  error,
  success,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  labelStyle,
  errorStyle,
  helperText,
  required = false,
  clearable = false,
  onClear,
  onFocus,
  onBlur,
  value,
  onChangeText,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!value);
  const inputRef = useRef<TextInput>(null);

  const labelPosition = useSharedValue(hasValue ? 1 : 0);
  const labelScale = useSharedValue(hasValue ? 0.85 : 1);
  const borderColor = useSharedValue(COLORS.border);
  const borderWidth = useSharedValue(1);
  const containerScale = useSharedValue(1);

  useEffect(() => {
    const newHasValue = !!value;
    if (newHasValue !== hasValue) {
      setHasValue(newHasValue);
      if (!isFocused) {
        labelPosition.value = withTiming(newHasValue ? 1 : 0, { duration: ANIMATIONS.normal });
        labelScale.value = withTiming(newHasValue ? 0.85 : 1, { duration: ANIMATIONS.normal });
      }
    }
  }, [value, hasValue, isFocused]);

  useEffect(() => {
    if (error) {
      borderColor.value = withTiming(COLORS.error, { duration: ANIMATIONS.normal });
      runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
    } else if (success) {
      borderColor.value = withTiming(COLORS.success, { duration: ANIMATIONS.normal });
    } else if (isFocused) {
      borderColor.value = withTiming(COLORS.primary, { duration: ANIMATIONS.normal });
    } else {
      borderColor.value = withTiming(COLORS.border, { duration: ANIMATIONS.normal });
    }
  }, [error, success, isFocused]);

  const animatedLabelStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            labelPosition.value,
            [0, 1],
            [0, -28]
          ),
        },
        {
          scale: labelScale.value,
        },
      ] as any,
      color: labelPosition.value === 1 
        ? (error ? COLORS.error : success ? COLORS.success : COLORS.primary)
        : COLORS.textSecondary,
    };
  });

  const animatedBorderStyle = useAnimatedStyle(() => {
    return {
      borderColor: borderColor.value,
      borderWidth: borderWidth.value,
      transform: [{ scale: containerScale.value }],
    };
  });

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: containerScale.value }],
    };
  });

  const handleFocus = () => {
    setIsFocused(true);
    labelPosition.value = withTiming(1, { duration: ANIMATIONS.normal });
    labelScale.value = withTiming(0.85, { duration: ANIMATIONS.normal });
    borderWidth.value = withSpring(2, ANIMATIONS.spring);
    containerScale.value = withSpring(1.02, ANIMATIONS.springLight);
    onFocus?.(null as any);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!hasValue) {
      labelPosition.value = withTiming(0, { duration: ANIMATIONS.normal });
      labelScale.value = withTiming(1, { duration: ANIMATIONS.normal });
    }
    borderWidth.value = withSpring(1, ANIMATIONS.spring);
    containerScale.value = withSpring(1, ANIMATIONS.springLight);
    onBlur?.(null as any);
  };

  const handleChangeText = (text: string) => {
    const newHasValue = !!text;
    if (newHasValue !== hasValue) {
      setHasValue(newHasValue);
      if (!isFocused) {
        labelPosition.value = withTiming(newHasValue ? 1 : 0, { duration: ANIMATIONS.normal });
        labelScale.value = withTiming(newHasValue ? 0.85 : 1, { duration: ANIMATIONS.normal });
      }
    }
    onChangeText?.(text);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChangeText) {
      onChangeText('');
    }
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleLabelPress = () => {
    inputRef.current?.focus();
  };

  return (
    <AnimatedView style={[styles.container, containerStyle, animatedContainerStyle]}>
      <AnimatedView style={[styles.inputContainer, animatedBorderStyle]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        
        <View style={styles.inputWrapper}>
          <TouchableOpacity 
            style={styles.labelContainer} 
            onPress={handleLabelPress}
            activeOpacity={0.7}
          >
            <Animated.Text style={[styles.label, animatedLabelStyle, labelStyle]}>
              {label}
              {required && <Text style={styles.required}> *</Text>}
            </Animated.Text>
          </TouchableOpacity>
          
          <AnimatedTextInput
            ref={inputRef}
            style={[styles.input, inputStyle]}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChangeText={handleChangeText}
            value={value}
            placeholder=""
            placeholderTextColor="transparent"
            {...props}
          />
        </View>

        {clearable && hasValue && !props.editable === false && (
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Ionicons name="close-circle" size={20} color={COLORS.textTertiary} />
          </TouchableOpacity>
        )}

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </AnimatedView>

      {(error || helperText) && (
        <View style={styles.helperContainer}>
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={14} color={COLORS.error} />
              <Text style={[styles.errorText, errorStyle]}>{error}</Text>
            </View>
          )}
          {helperText && !error && (
            <Text style={styles.helperText}>{helperText}</Text>
          )}
        </View>
      )}
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SIZES.margin,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
  },
  leftIcon: {
    paddingLeft: SIZES.padding,
    paddingRight: SIZES.padding / 2,
  },
  rightIcon: {
    paddingRight: SIZES.padding,
    paddingLeft: SIZES.padding / 2,
  },
  clearButton: {
    paddingRight: SIZES.padding,
    paddingLeft: SIZES.padding / 2,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
  },
  labelContainer: {
    position: 'absolute',
    left: SIZES.padding,
    top: 18,
    zIndex: 1,
  },
  label: {
    ...FONTS.body2,
    fontWeight: '500',
  },
  required: {
    color: COLORS.error,
  },
  input: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: 18,
    paddingTop: 26,
    ...FONTS.body2,
    color: COLORS.textPrimary,
  },
  helperContainer: {
    marginTop: 6,
    marginLeft: SIZES.padding,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  errorText: {
    ...FONTS.caption,
    color: COLORS.error,
    flex: 1,
  },
  helperText: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
  },
});

