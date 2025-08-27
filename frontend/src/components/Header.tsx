import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS } from '../theme';

const { width } = Dimensions.get('window');

interface HeaderProps {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
  onBackPress?: () => void;
  rightComponent?: React.ReactNode;
  gradient?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showSearch = false,
  onSearch,
  onBackPress,
  rightComponent,
  gradient = true,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const searchWidth = useSharedValue(0);
  const searchOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(1);

  const animatedSearchStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(
        searchWidth.value,
        [0, 1],
        [0, width - SIZES.padding * 4],
        Extrapolate.CLAMP
      ),
      opacity: searchOpacity.value,
    };
  });

  const animatedTitleStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
    };
  });

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    searchWidth.value = withSpring(1, ANIMATIONS.spring);
    searchOpacity.value = withTiming(1, { duration: 200 });
    titleOpacity.value = withTiming(0, { duration: 200 });
  };

  const handleSearchBlur = () => {
    setIsSearchFocused(false);
    if (!searchQuery) {
      searchWidth.value = withSpring(0, ANIMATIONS.spring);
      searchOpacity.value = withTiming(0, { duration: 200 });
      titleOpacity.value = withTiming(1, { duration: 200 });
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    onSearch?.(text);
  };

  const handleSearchClear = () => {
    setSearchQuery('');
    onSearch?.('');
    searchWidth.value = withSpring(0, ANIMATIONS.spring);
    searchOpacity.value = withTiming(0, { duration: 200 });
    titleOpacity.value = withTiming(1, { duration: 200 });
  };

  const HeaderContent = () => (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {onBackPress && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackPress}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
        )}

        <View style={styles.titleContainer}>
          <Animated.Text style={[styles.title, animatedTitleStyle]}>
            {title}
          </Animated.Text>
          {subtitle && (
            <Animated.Text style={[styles.subtitle, animatedTitleStyle]}>
              {subtitle}
            </Animated.Text>
          )}
        </View>

        {rightComponent && (
          <View style={styles.rightComponent}>
            {rightComponent}
          </View>
        )}
      </View>

      {showSearch && (
        <View style={styles.searchContainer}>
          <Animated.View style={[styles.searchInputContainer, animatedSearchStyle]}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search restaurants..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchQuery}
              onChangeText={handleSearchChange}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleSearchClear}
              >
                <Text style={styles.clearButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      )}
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.gradientContainer}
      >
        <HeaderContent />
      </LinearGradient>
    );
  }

  return <HeaderContent />;
};

const styles = StyleSheet.create({
  gradientContainer: {
    ...SHADOWS.dark,
  },
  container: {
    paddingTop: SIZES.padding * 2,
    paddingBottom: SIZES.padding,
    paddingHorizontal: SIZES.padding,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.padding,
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '600' as const,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    color: COLORS.white,
    ...FONTS.h2,
    fontWeight: '700' as const,
  },
  subtitle: {
    color: COLORS.white,
    ...FONTS.body2,
    opacity: 0.9,
    marginTop: 2,
  },
  rightComponent: {
    marginLeft: SIZES.padding,
  },
  searchContainer: {
    alignItems: 'center',
  },
  searchInputContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: SIZES.radius,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    height: 48,
    ...SHADOWS.light,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    ...FONTS.body2,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SIZES.padding / 2,
  },
  clearButtonText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
