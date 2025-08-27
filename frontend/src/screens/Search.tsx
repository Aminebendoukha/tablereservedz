import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  Dimensions,
  TextInput,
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
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { RestaurantCard } from '../components/RestaurantCard';
import { Button } from '../components/Button';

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

interface SearchFilter {
  cuisine: string;
  priceRange: string;
  rating: number;
  city: string;
  isOpen: boolean;
}

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'restaurant' | 'cuisine' | 'city';
  icon: string;
}

export function SearchScreen({ navigation }: any) {
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilter>({
    cuisine: 'all',
    priceRange: 'all',
    rating: 0,
    city: 'all',
    isOpen: false,
  });

  // Animation values
  const searchBarScale = useSharedValue(1);
  const filterPanelHeight = useSharedValue(0);
  const listOpacity = useSharedValue(0);
  const suggestionOpacity = useSharedValue(0);

  const searchInputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);

  const cuisineTypes = [
    { id: 'all', name: 'All Cuisines', icon: 'restaurant' },
    { id: 'french', name: 'French', icon: 'wine' },
    { id: 'italian', name: 'Italian', icon: 'pizza' },
    { id: 'algerian', name: 'Algerian', icon: 'leaf' },
    { id: 'asian', name: 'Asian', icon: 'fish' },
    { id: 'fast-food', name: 'Fast Food', icon: 'fast-food' },
    { id: 'mediterranean', name: 'Mediterranean', icon: 'sunny' },
    { id: 'seafood', name: 'Seafood', icon: 'fish' },
  ];

  const priceRanges = [
    { id: 'all', name: 'All Prices', symbol: '' },
    { id: '$', name: 'Budget', symbol: '$' },
    { id: '$$', name: 'Moderate', symbol: '$$' },
    { id: '$$$', name: 'Expensive', symbol: '$$$' },
    { id: '$$$$', name: 'Luxury', symbol: '$$$$' },
  ];

  const cities = [
    { id: 'all', name: 'All Cities' },
    { id: 'algiers', name: 'Algiers' },
    { id: 'oran', name: 'Oran' },
    { id: 'constantine', name: 'Constantine' },
    { id: 'annaba', name: 'Annaba' },
    { id: 'blida', name: 'Blida' },
  ];

  useEffect(() => {
    loadRestaurants();
    generateSuggestions();
  }, []);

  useEffect(() => {
    filterRestaurants();
  }, [searchQuery, restaurants, filters]);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockRestaurants: Restaurant[] = [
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
          city: "Oran",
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
          city: "Constantine",
          average_rating: 3.9,
          total_reviews: 45,
          price_range: "$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=5",
        },
        {
          id: '6',
          name: "Mediterranean Delight",
          description: "Fresh Mediterranean cuisine with local ingredients",
          cuisine_type: "Mediterranean",
          city: "Annaba",
          average_rating: 4.2,
          total_reviews: 78,
          price_range: "$$",
          is_active: true,
          image: "https://picsum.photos/300/200?random=6",
        },
      ];

      setRestaurants(mockRestaurants);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSuggestions = () => {
    const mockSuggestions: SearchSuggestion[] = [
      { id: '1', text: 'French restaurants', type: 'cuisine', icon: 'wine' },
      { id: '2', text: 'Pizza places', type: 'cuisine', icon: 'pizza' },
      { id: '3', text: 'Algiers restaurants', type: 'city', icon: 'location' },
      { id: '4', text: 'Sushi bars', type: 'cuisine', icon: 'fish' },
      { id: '5', text: 'Fine dining', type: 'restaurant', icon: 'restaurant' },
      { id: '6', text: 'Fast food', type: 'cuisine', icon: 'fast-food' },
    ];
    setSuggestions(mockSuggestions);
  };

  const filterRestaurants = () => {
    let filtered = restaurants;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.cuisine_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by cuisine
    if (filters.cuisine !== 'all') {
      filtered = filtered.filter(restaurant =>
        restaurant.cuisine_type.toLowerCase() === filters.cuisine
      );
    }

    // Filter by price range
    if (filters.priceRange !== 'all') {
      filtered = filtered.filter(restaurant =>
        restaurant.price_range === filters.priceRange
      );
    }

    // Filter by rating
    if (filters.rating > 0) {
      filtered = filtered.filter(restaurant =>
        restaurant.average_rating >= filters.rating
      );
    }

    // Filter by city
    if (filters.city !== 'all') {
      filtered = filtered.filter(restaurant =>
        restaurant.city.toLowerCase() === filters.city
      );
    }

    // Filter by open status
    if (filters.isOpen) {
      filtered = filtered.filter(restaurant => restaurant.is_active);
    }

    setFilteredRestaurants(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRestaurants();
    setRefreshing(false);
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text.trim()) {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSuggestionPress = (suggestion: SearchSuggestion) => {
    setSearchQuery(suggestion.text);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    searchInputRef.current?.blur();
  };

  const handleRestaurantPress = useCallback((restaurant: Restaurant) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('Restaurant', { 
      id: restaurant.id, 
      restaurant 
    });
  }, [navigation]);

  const handleFilterToggle = () => {
    setShowFilters(!showFilters);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    
    if (!showFilters) {
      filterPanelHeight.value = withSpring(300, ANIMATIONS.spring);
    } else {
      filterPanelHeight.value = withSpring(0, ANIMATIONS.spring);
    }
  };

  const handleFilterChange = (filterType: keyof SearchFilter, value: any) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const clearFilters = () => {
    setFilters({
      cuisine: 'all',
      priceRange: 'all',
      rating: 0,
      city: 'all',
      isOpen: false,
    });
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
  };

  const clearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const animatedFilterPanelStyle = useAnimatedStyle(() => ({
    height: filterPanelHeight.value,
  }));

  const animatedListStyle = useAnimatedStyle(() => ({
    opacity: listOpacity.value,
  }));

  const animatedSuggestionStyle = useAnimatedStyle(() => ({
    opacity: suggestionOpacity.value,
  }));

  const renderSearchBar = () => (
    <View style={styles.searchBarContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={20} color={COLORS.textSecondary} />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search restaurants, cuisines, or cities..."
          placeholderTextColor={COLORS.textSecondary}
          value={searchQuery}
          onChangeText={handleSearchChange}
          onFocus={() => {
            suggestionOpacity.value = withTiming(1, { duration: 200 });
          }}
          onBlur={() => {
            suggestionOpacity.value = withTiming(0, { duration: 200 });
          }}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity 
        style={[styles.filterButton, showFilters && styles.filterButtonActive]}
        onPress={handleFilterToggle}
      >
        <Ionicons 
          name="options" 
          size={20} 
          color={showFilters ? COLORS.white : COLORS.primary} 
        />
      </TouchableOpacity>
    </View>
  );

  const renderSuggestions = () => (
    <Animated.View style={[styles.suggestionsContainer, animatedSuggestionStyle]}>
      <Text style={styles.suggestionsTitle}>Popular Searches</Text>
      <FlatList
        data={suggestions}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.suggestionItem}
            onPress={() => handleSuggestionPress(item)}
          >
            <Ionicons name={item.icon as any} size={16} color={COLORS.primary} />
            <Text style={styles.suggestionText}>{item.text}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.suggestionsList}
      />
    </Animated.View>
  );

  const renderFilterPanel = () => (
    <Animated.View style={[styles.filterPanel, animatedFilterPanelStyle]}>
      <View style={styles.filterSection}>
        <Text style={styles.filterSectionTitle}>Cuisine Type</Text>
        <FlatList
          data={cuisineTypes}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                filters.cuisine === item.id && styles.filterChipActive
              ]}
              onPress={() => handleFilterChange('cuisine', item.id)}
            >
              <Ionicons 
                name={item.icon as any} 
                size={16} 
                color={filters.cuisine === item.id ? COLORS.white : COLORS.primary} 
              />
              <Text style={[
                styles.filterChipText,
                filters.cuisine === item.id && styles.filterChipTextActive
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsList}
        />
      </View>

      <View style={styles.filterSection}>
        <Text style={styles.filterSectionTitle}>Price Range</Text>
        <FlatList
          data={priceRanges}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                filters.priceRange === item.id && styles.filterChipActive
              ]}
              onPress={() => handleFilterChange('priceRange', item.id)}
            >
              <Text style={[
                styles.filterChipText,
                filters.priceRange === item.id && styles.filterChipTextActive
              ]}>
                {item.symbol || item.name}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsList}
        />
      </View>

      <View style={styles.filterSection}>
        <Text style={styles.filterSectionTitle}>Minimum Rating</Text>
        <View style={styles.ratingFilter}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <TouchableOpacity
              key={rating}
              style={[
                styles.ratingChip,
                filters.rating === rating && styles.ratingChipActive
              ]}
              onPress={() => handleFilterChange('rating', rating)}
            >
              <Text style={[
                styles.ratingChipText,
                filters.rating === rating && styles.ratingChipTextActive
              ]}>
                {rating}+ ⭐
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.filterActions}>
        <Button
          title="Clear Filters"
          onPress={clearFilters}
          variant="outline"
          size="small"
          style={styles.clearFiltersButton}
        />
        <Button
          title="Apply Filters"
          onPress={handleFilterToggle}
          variant="primary"
          size="small"
          style={styles.applyFiltersButton}
        />
      </View>
    </Animated.View>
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
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyTitle}>No restaurants found</Text>
      <Text style={styles.emptySubtitle}>
        Try adjusting your search criteria or filters
      </Text>
      <Button
        title="Clear Search"
        onPress={() => {
          setSearchQuery('');
          clearFilters();
        }}
        variant="outline"
        style={styles.emptyButton}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Search</Text>
          <Text style={styles.headerSubtitle}>Find your perfect restaurant</Text>
        </View>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        {renderSearchBar()}
        {searchQuery.length === 0 && renderSuggestions()}
      </View>

      {/* Filter Panel */}
      {renderFilterPanel()}

      {/* Results */}
      <Animated.View style={[styles.resultsContainer, animatedListStyle]}>
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>
            {searchQuery 
              ? `Search Results (${filteredRestaurants.length})` 
              : `All Restaurants (${filteredRestaurants.length})`
            }
          </Text>
          {filteredRestaurants.length > 0 && (
            <TouchableOpacity style={styles.sortButton}>
              <Ionicons name="funnel" size={16} color={COLORS.primary} />
              <Text style={styles.sortButtonText}>Sort</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          ref={flatListRef}
          data={filteredRestaurants}
          renderItem={renderRestaurantCard}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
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
          onScrollBeginDrag={() => {
            listOpacity.value = withTiming(1, { duration: 300 });
          }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: SIZES.padding,
    paddingBottom: SIZES.padding * 2,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    ...FONTS.h1,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: SIZES.padding / 2,
  },
  headerSubtitle: {
    ...FONTS.body1,
    color: COLORS.white,
    opacity: 0.9,
  },
  searchContainer: {
    marginTop: -SIZES.padding,
    paddingHorizontal: SIZES.padding,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.padding,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SIZES.padding,
    height: 50,
    ...SHADOWS.medium,
  },
  searchInput: {
    flex: 1,
    marginLeft: SIZES.padding / 2,
    ...FONTS.body2,
    color: COLORS.textPrimary,
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  suggestionsContainer: {
    marginTop: SIZES.padding,
  },
  suggestionsTitle: {
    ...FONTS.h4,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding,
  },
  suggestionsList: {
    gap: SIZES.padding,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding / 2,
    borderRadius: BORDER_RADIUS.lg,
    gap: SIZES.padding / 2,
    ...SHADOWS.light,
  },
  suggestionText: {
    ...FONTS.body3,
    color: COLORS.textPrimary,
  },
  filterPanel: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.padding,
    marginTop: SIZES.padding,
    borderRadius: BORDER_RADIUS.xl,
    padding: SIZES.padding,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  filterSection: {
    marginBottom: SIZES.padding * 1.5,
  },
  filterSectionTitle: {
    ...FONTS.h4,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding,
  },
  filterChipsList: {
    gap: SIZES.padding / 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding / 2,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SIZES.padding / 2,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    ...FONTS.body3,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  ratingFilter: {
    flexDirection: 'row',
    gap: SIZES.padding / 2,
  },
  ratingChip: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding / 2,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ratingChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ratingChipText: {
    ...FONTS.body3,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  ratingChipTextActive: {
    color: COLORS.white,
  },
  filterActions: {
    flexDirection: 'row',
    gap: SIZES.padding,
  },
  clearFiltersButton: {
    flex: 1,
  },
  applyFiltersButton: {
    flex: 1,
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: SIZES.padding,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SIZES.padding,
  },
  resultsTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortButtonText: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 100,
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
  emptyButton: {
    minWidth: 150,
  },
  footer: {
    height: 20,
  },
});
