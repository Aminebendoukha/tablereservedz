import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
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
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = 200;

interface RestaurantCardProps {
  restaurant: {
    id: number;
    name: string;
    cuisine: string;
    city: string;
    rating?: number;
    image?: string;
    priceRange?: string;
    isOpen?: boolean;
  };
  onPress: () => void;
  index?: number;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  onPress,
  index = 0,
}) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(50);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    // Staggered animation for cards
    const delay = index * 100;
    setTimeout(() => {
      translateY.value = withSpring(0, ANIMATIONS.spring);
      opacity.value = withTiming(1, { duration: 500 });
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
      ] as any,
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.95, ANIMATIONS.spring);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, ANIMATIONS.spring);
  };

  const getStatusColor = () => {
    return restaurant.isOpen ? COLORS.success : COLORS.error;
  };

  const getStatusText = () => {
    return restaurant.isOpen ? 'Open Now' : 'Closed';
  };

  const renderRating = () => {
    if (!restaurant.rating) return null;
    
    return (
      <View style={styles.ratingContainer}>
        <Text style={styles.ratingText}>★ {restaurant.rating}</Text>
      </View>
    );
  };

  const renderPriceRange = () => {
    if (!restaurant.priceRange) return null;
    
    return (
      <View style={styles.priceContainer}>
        <Text style={styles.priceText}>{restaurant.priceRange}</Text>
      </View>
    );
  };

  return (
    <AnimatedTouchable
      style={[styles.container, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri: restaurant.image || 'https://via.placeholder.com/300x200/FF6B35/FFFFFF?text=Restaurant',
          }}
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.gradient}
        />
        
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        {/* Rating */}
        {renderRating()}

        {/* Price Range */}
        {renderPriceRange()}
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <Text style={styles.cuisine} numberOfLines={1}>
          {restaurant.cuisine}
        </Text>
        <View style={styles.locationContainer}>
          <Text style={styles.location}>📍 {restaurant.city}</Text>
        </View>
      </View>
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius * 1.5,
    marginHorizontal: SIZES.margin,
    marginVertical: SIZES.margin / 2,
    ...SHADOWS.dark,
    overflow: 'hidden',
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  statusBadge: {
    position: 'absolute',
    top: SIZES.padding,
    right: SIZES.padding,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    ...FONTS.body4,
    fontWeight: '600',
  },
  ratingContainer: {
    position: 'absolute',
    top: SIZES.padding,
    left: SIZES.padding,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: COLORS.primary,
    ...FONTS.body4,
    fontWeight: '600',
  },
  priceContainer: {
    position: 'absolute',
    bottom: SIZES.padding,
    right: SIZES.padding,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priceText: {
    color: COLORS.textPrimary,
    ...FONTS.body4,
    fontWeight: '600',
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SIZES.padding,
  },
  name: {
    color: COLORS.white,
    ...FONTS.h3,
    fontWeight: '700',
    marginBottom: 4,
  },
  cuisine: {
    color: COLORS.white,
    ...FONTS.body2,
    opacity: 0.9,
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    color: COLORS.white,
    ...FONTS.body3,
    opacity: 0.8,
  },
});
