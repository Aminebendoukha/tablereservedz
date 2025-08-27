
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Dimensions,
  StatusBar,
  Alert,
  Linking,
  TouchableOpacity,
  Image,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedRef,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import axios from 'axios';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { Header } from '../components/Header';
import { RestaurantCard } from '../components/RestaurantCard';
import { Button } from '../components/Button';
import { API_CONFIG, API_ENDPOINTS, getApiUrl, getNetworkErrorMessage } from '../config/api';

const { width, height } = Dimensions.get('window');

interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine_type: string;
  city: string;
  average_rating: number;
  total_reviews: number;
  price_range: string;
  is_active: boolean;
  image?: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export function HomeScreen({ navigation }: any) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Animation values
  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);
  const listOpacity = useSharedValue(0);
  const searchBarScale = useSharedValue(1);
  const categoryScale = useSharedValue(1);

  const flatListRef = useAnimatedRef<FlatList>();
  const searchInputRef = useRef<any>(null);

  const categories: Category[] = [
    { id: 'all', name: 'All', icon: 'restaurant', color: COLORS.primary },
    { id: 'french', name: 'French', icon: 'wine', color: '#FF6B6B' },
    { id: 'italian', name: 'Italian', icon: 'pizza', color: '#4ECDC4' },
    { id: 'algerian', name: 'Algerian', icon: 'leaf', color: '#45B7D1' },
    { id: 'asian', name: 'Asian', icon: 'fish', color: '#96CEB4' },
    { id: 'fast-food', name: 'Fast Food', icon: 'fast-food', color: '#FFEAA7' },
  ];

  useEffect(() => {
    fetchRestaurants();
    // Animate list in
    setTimeout(() => {
      listOpacity.value = withTiming(1, { duration: 800 });
    }, 300);
  }, []);

  useEffect(() => {
    filterRestaurants();
  }, [searchQuery, restaurants, selectedCategory]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching restaurants from:', getApiUrl(API_ENDPOINTS.RESTAURANTS));
      const response = await axios.get(getApiUrl(API_ENDPOINTS.RESTAURANTS));
      
      console.log('API Response:', response.data);
      
      if (response.data.status === 'success' && response.data.data) {
        const enhancedRestaurants = response.data.data.map((restaurant: any) => ({
          ...restaurant,
          image: restaurant.image || `https://picsum.photos/300/200?random=${restaurant.id}`,
        }));
        setRestaurants(enhancedRestaurants);
        setFilteredRestaurants(enhancedRestaurants);
      } else {
        throw new Error('Invalid API response format');
      }
    } catch (error: any) {
      console.error('Error fetching restaurants:', error);
      setError(getNetworkErrorMessage(error));
      
      // Show fallback data for demo
      const fallbackRestaurants: Restaurant[] = [
        {
          id: '1',
          name: "Le Petit Paris",
          description: "Authentic French cuisine in the heart of Algiers",
          cuisine_type: "French",
          city: "Algiers",
          average_rating: 4.5,
          total_reviews: 127,
          price_range: "$$$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=1",
        },
        {
          id: '2',
          name: "Casbah Restaurant",
          description: "Traditional Algerian cuisine with a modern twist",
          cuisine_type: "Algerian",
          city: "Algiers",
          average_rating: 4.3,
          total_reviews: 89,
          price_range: "$$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=2",
        },
        {
          id: '3',
          name: "La Piazza",
          description: "Italian restaurant serving authentic pasta and pizza",
          cuisine_type: "Italian",
          city: "Algiers",
          average_rating: 4.1,
          total_reviews: 56,
          price_range: "$$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=3",
        },
        {
          id: '4',
          name: "Sushi Bar",
          description: "Fresh sushi and Japanese cuisine",
          cuisine_type: "Asian",
          city: "Algiers",
          average_rating: 4.7,
          total_reviews: 203,
          price_range: "$$$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=4",
        },
        {
          id: '5',
          name: "Burger House",
          description: "Gourmet burgers and American classics",
          cuisine_type: "Fast Food",
          city: "Algiers",
          average_rating: 3.9,
          total_reviews: 45,
          price_range: "$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=5",
        },
      ];
      setRestaurants(fallbackRestaurants);
      setFilteredRestaurants(fallbackRestaurants);
    } finally {
      setLoading(false);
    }
  };

  const filterRestaurants = () => {
    let filtered = restaurants;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(restaurant =>
        restaurant.cuisine_type.toLowerCase() === selectedCategory
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.cuisine_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRestaurants(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRestaurants();
    setRefreshing(false);
  };

  const handleRestaurantPress = useCallback((restaurant: Restaurant) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    console.log('Navigating to restaurant:', restaurant);
    navigation.navigate('Restaurant', { 
      id: restaurant.id, 
      restaurant 
    });
  }, [navigation]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const handleCategoryPress = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    
    // Animate category selection
    categoryScale.value = withSpring(0.95, ANIMATIONS.spring, () => {
      categoryScale.value = withSpring(1, ANIMATIONS.spring);
    });
  }, []);

  const handleLoginPress = useCallback(() => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    console.log('Navigating to Login');
    navigation.navigate('Login');
  }, [navigation]);

  const handleReservationsPress = useCallback(() => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    console.log('Navigating to Reservations');
    // Navigate to the Reservations screen
    navigation.navigate('Reservations');
  }, [navigation]);

  const handleOrdersPress = useCallback(() => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    console.log('Navigating to Orders');
    // Navigate to the Orders screen
    navigation.navigate('Orders');
  }, [navigation]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      
      // Animate header opacity based on scroll
      if (event.contentOffset.y > 50) {
        headerOpacity.value = withTiming(0.95, { duration: 200 });
      } else {
        headerOpacity.value = withTiming(1, { duration: 200 });
      }
    },
  });

  const animatedHeaderStyle = useAnimatedStyle(() => {
    return {
      opacity: headerOpacity.value,
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [0, 100],
            [0, -20],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  const animatedListStyle = useAnimatedStyle(() => {
    return {
      opacity: listOpacity.value,
    };
  });

  const animatedSearchBarStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: searchBarScale.value }],
    };
  });

  const animatedCategoryStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: categoryScale.value }],
    };
  });

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategory === item.id && styles.categoryItemActive,
        { borderColor: item.color }
      ]}
      onPress={() => handleCategoryPress(item.id)}
      activeOpacity={0.8}
    >
      <View style={[styles.categoryIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon as any} size={20} color={COLORS.white} />
      </View>
      <Text style={[
        styles.categoryText,
        selectedCategory === item.id && styles.categoryTextActive
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderRestaurantCard = ({ item, index }: { item: Restaurant; index: number }) => (
    <RestaurantCard
      restaurant={{
        id: Number(item.id),
        name: item.name,
        cuisine: item.cuisine_type,
        city: item.city,
        rating: item.average_rating,
        image: item.image,
        priceRange: item.price_range,
        isOpen: item.is_active,
      }}
      onPress={() => handleRestaurantPress(item)}
      index={index}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🍽️</Text>
      <Text style={styles.emptyTitle}>
        {error ? 'Connection Error' : 'No restaurants found'}
      </Text>
      <Text style={[styles.emptySubtitle as any]}>
        {error ? String(error) : 'Try adjusting your search criteria or category filter'}
      </Text>
      <Button
        title="Refresh"
        onPress={fetchRestaurants}
        variant="outline"
        style={styles.refreshButton}
        icon={<Ionicons name="refresh" size={20} color={COLORS.primary} />}
      />
      {error && (
        <Button
          title="Check API Connection"
          onPress={() => {
            Alert.alert(
              'API Connection',
              `Make sure your backend server is running on ${API_CONFIG.BASE_URL}`,
              [
                { text: 'OK' },
                { text: 'Open Backend', onPress: () => Linking.openURL(API_CONFIG.BASE_URL) }
              ]
            );
          }}
          variant="secondary"
          style={styles.refreshButton}
          icon={<Ionicons name="server" size={20} color={COLORS.white} />}
        />
      )}
    </View>
  );

  const renderQuickActions = () => (
    <Animated.View style={[styles.quickActionsContainer, animatedSearchBarStyle]}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsRow}>
        <Button
          title="My Reservations"
          onPress={handleReservationsPress}
          variant="secondary"
          size="small"
          style={styles.quickActionButton}
          icon={<Ionicons name="calendar" size={16} color={COLORS.white} />}
        />
        <Button
          title="My Orders"
          onPress={handleOrdersPress}
          variant="outline"
          size="small"
          style={styles.quickActionButton}
          icon={<Ionicons name="receipt" size={16} color={COLORS.primary} />}
        />
      </View>
    </Animated.View>
  );

  const renderCategories = () => (
    <Animated.View style={[styles.categoriesContainer, animatedCategoryStyle]}>
      <Text style={styles.sectionTitle}>Categories</Text>
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
      />
    </Animated.View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingIcon}>🍽️</Text>
      <Text style={styles.loadingText}>Loading restaurants...</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <Animated.View style={[styles.headerContainer, animatedHeaderStyle]}>
        <Header
          title="TableReserveDZ"
          subtitle="Find your perfect table"
          showSearch={true}
          onSearch={handleSearch}
          rightComponent={
            <Button
              title="Login"
              onPress={handleLoginPress}
              variant="ghost"
              size="small"
              style={styles.loginButton}
              icon={<Ionicons name="log-in" size={16} color={COLORS.white} />}
            />
          }
        />
      </Animated.View>

      <Animated.View style={[styles.content, animatedListStyle]}>
        {loading ? (
          renderLoadingState()
        ) : (
          <>
            {renderQuickActions()}
            {renderCategories()}
            
            <View style={styles.restaurantsSection}>
              <Text style={styles.sectionTitle}>
                {searchQuery 
                  ? `Search Results (${filteredRestaurants.length})` 
                  : selectedCategory !== 'all'
                  ? `${categories.find(c => c.id === selectedCategory)?.name} Restaurants (${filteredRestaurants.length})`
                  : `Popular Restaurants (${filteredRestaurants.length})`
                }
              </Text>
            </View>

            <FlatList
              ref={flatListRef}
              data={filteredRestaurants}
              renderItem={renderRestaurantCard}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
              onScroll={scrollHandler}
              scrollEventThrottle={16}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={COLORS.primary}
                  colors={[COLORS.primary]}
                />
              }
              ListEmptyComponent={renderEmptyState}
              ListFooterComponent={<View style={styles.footer} />}
            />
          </>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    zIndex: 1000,
  },
  content: {
    flex: 1,
  },
  quickActionsContainer: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding,
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.margin,
    marginTop: -SIZES.margin,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SIZES.padding,
    gap: SIZES.padding,
  },
  quickActionButton: {
    flex: 1,
  },
  categoriesContainer: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding,
  },
  categoriesList: {
    paddingHorizontal: SIZES.padding,
    gap: SIZES.padding,
  },
  categoryItem: {
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    minWidth: 80,
    ...SHADOWS.light,
  },
  categoryItemActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  categoryText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  restaurantsSection: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SIZES.padding,
  },
  listContainer: {
    paddingBottom: 100, // Space for bottom tabs
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.padding * 4,
  },
  loadingIcon: {
    fontSize: 64,
    marginBottom: SIZES.padding,
  },
  loadingText: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.padding * 4,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SIZES.padding,
  },
  emptyTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding / 2,
  },
  emptySubtitle: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SIZES.padding * 2,
  },
  refreshButton: {
    minWidth: 120,
    marginVertical: SIZES.padding / 2,
  },
  loginButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  footer: {
    height: 20,
  },
});
