
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  Alert,
  StatusBar,
  FlatList,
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
import axios from 'axios';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { Button } from '../components/Button';
import { API_CONFIG, API_ENDPOINTS, getApiUrl, getNetworkErrorMessage } from '../config/api';

const { width, height } = Dimensions.get('window');

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  is_vegetarian: boolean;
  is_available: boolean;
  category_name: string;
  image?: string;
}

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

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export function RestaurantScreen({ route, navigation }: any) {
  const { id, restaurant } = route.params;
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [favorite, setFavorite] = useState(false);

  // Animation values
  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);
  const imageScale = useSharedValue(1);
  const categoryScale = useSharedValue(1);
  const menuOpacity = useSharedValue(0);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchMenuItems();
    
    // Animate menu in
    setTimeout(() => {
      menuOpacity.value = withTiming(1, { duration: 800 });
    }, 300);
  }, [id]);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      console.log('Fetching menu for restaurant:', id);
      
      const response = await axios.get(getApiUrl(API_ENDPOINTS.RESTAURANT_MENU(id)));
      console.log('Menu response:', response.data);
      
      if (response.data.status === 'success' && response.data.data) {
        const items = response.data.data;
        setMenuItems(items);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(items.map((item: MenuItem) => item.category_name))] as string[];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
      Alert.alert('Error', getNetworkErrorMessage(error));
      // Fallback menu data
      const fallbackMenu: MenuItem[] = [
        {
          id: '1',
          name: 'Escargots de Bourgogne',
          description: 'Traditional French snails in garlic butter',
          price: 2500,
          currency: 'DZD',
          is_vegetarian: false,
          is_available: true,
          category_name: 'Entrees',
        },
        {
          id: '2',
          name: 'Soupe à l\'Oignon',
          description: 'Classic French onion soup with melted cheese',
          price: 1200,
          currency: 'DZD',
          is_vegetarian: true,
          is_available: true,
          category_name: 'Entrees',
        },
        {
          id: '3',
          name: 'Coq au Vin',
          description: 'Braised chicken in red wine with mushrooms',
          price: 3500,
          currency: 'DZD',
          is_vegetarian: false,
          is_available: true,
          category_name: 'Plats Principaux',
        },
        {
          id: '4',
          name: 'Crème Brûlée',
          description: 'Classic vanilla custard with caramelized sugar',
          price: 800,
          currency: 'DZD',
          is_vegetarian: true,
          is_available: true,
          category_name: 'Desserts',
        },
        {
          id: '5',
          name: 'Salade Niçoise',
          description: 'Fresh salad with tuna, eggs, and vegetables',
          price: 1800,
          currency: 'DZD',
          is_vegetarian: false,
          is_available: true,
          category_name: 'Entrees',
        },
        {
          id: '6',
          name: 'Ratatouille',
          description: 'Provençal vegetable stew',
          price: 1600,
          currency: 'DZD',
          is_vegetarian: true,
          is_available: true,
          category_name: 'Plats Principaux',
        },
      ];
      setMenuItems(fallbackMenu);
      setCategories(['Entrees', 'Plats Principaux', 'Desserts']);
    } finally {
      setLoading(false);
    }
  };

  const filteredMenuItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category_name === selectedCategory);

  const handleReservation = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Make Reservation',
      `Would you like to make a reservation at ${restaurant.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reserve Table', 
          onPress: () => {
            // Navigate to reservation screen
            navigation.navigate('ReservationsTab', { restaurantId: id });
          }
        }
      ]
    );
  };

  const handleOrder = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Place Order',
      `Would you like to place an order from ${restaurant.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Order Now', 
          onPress: () => {
            // Navigate to order screen
            navigation.navigate('OrdersTab', { restaurantId: id });
          }
        }
      ]
    );
  };

  const handleBack = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleFavorite = () => {
    setFavorite(!favorite);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleCategoryPress = (category: string) => {
    setSelectedCategory(category);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    
    // Animate category selection
    categoryScale.value = withSpring(0.95, ANIMATIONS.spring, () => {
      categoryScale.value = withSpring(1, ANIMATIONS.spring);
    });
  };

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      
      // Animate header opacity based on scroll
      if (event.contentOffset.y > 100) {
        headerOpacity.value = withTiming(0.95, { duration: 200 });
      } else {
        headerOpacity.value = withTiming(1, { duration: 200 });
      }
      
      // Animate image scale based on scroll
      imageScale.value = interpolate(
        event.contentOffset.y,
        [0, 200],
        [1, 1.1],
        Extrapolate.CLAMP
      );
    },
  });

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  const animatedImageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: imageScale.value }],
  }));

  const animatedCategoryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: categoryScale.value }],
  }));

  const animatedMenuStyle = useAnimatedStyle(() => ({
    opacity: menuOpacity.value,
  }));

  const renderHeader = () => (
    <Animated.View style={[styles.header, animatedHeaderStyle]}>
      <LinearGradient
        colors={['rgba(0,0,0,0.8)', 'transparent']}
        style={styles.headerGradient}
      />
      <View style={styles.headerTop}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.favoriteButton} onPress={handleFavorite}>
          <Ionicons 
            name={favorite ? "heart" : "heart-outline"} 
            size={24} 
            color={favorite ? COLORS.error : COLORS.white} 
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.headerContent}>
        <Text style={styles.restaurantName}>{restaurant.name}</Text>
        <Text style={styles.restaurantCuisine}>{restaurant.cuisine_type}</Text>
        <View style={styles.headerInfo}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color={COLORS.accent} />
            <Text style={styles.ratingText}>{restaurant.average_rating}</Text>
            <Text style={styles.reviewsText}>({restaurant.total_reviews} reviews)</Text>
          </View>
          <Text style={styles.priceRange}>{restaurant.price_range}</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderRestaurantImage = () => (
    <Animated.View style={[styles.imageContainer, animatedImageStyle]}>
      <Image
        source={{
          uri: restaurant.image || `https://picsum.photos/400/250?random=${restaurant.id}`,
        }}
        style={styles.restaurantImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.imageGradient}
      />
    </Animated.View>
  );

  const renderDescription = () => (
    <View style={styles.descriptionContainer}>
      <Text style={styles.descriptionTitle}>About</Text>
      <Text style={styles.descriptionText}>{restaurant.description}</Text>
      <View style={styles.locationContainer}>
        <Ionicons name="location" size={16} color={COLORS.primary} />
        <Text style={styles.locationText}>{restaurant.city}</Text>
      </View>
    </View>
  );

  const renderCategoryTabs = () => (
    <Animated.View style={[styles.categoryTabsContainer, animatedCategoryStyle]}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryTabsContent}
      >
        <TouchableOpacity
          style={[
            styles.categoryTab,
            selectedCategory === 'all' && styles.categoryTabActive
          ]}
          onPress={() => handleCategoryPress('all')}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.categoryTabText,
            selectedCategory === 'all' && styles.categoryTabTextActive
          ]}>
            All ({menuItems.length})
          </Text>
        </TouchableOpacity>
        
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryTab,
              selectedCategory === category && styles.categoryTabActive
            ]}
            onPress={() => handleCategoryPress(category)}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.categoryTabText,
              selectedCategory === category && styles.categoryTabTextActive
            ]}>
              {category} ({menuItems.filter(item => item.category_name === category).length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );

  const renderMenuItem = ({ item, index }: { item: MenuItem; index: number }) => (
    <Animated.View 
      key={item.id} 
      style={[
        styles.menuItem,
        { 
          transform: [{ 
            translateY: withDelay(index * 50, withSpring(0, ANIMATIONS.spring)) 
          }] 
        }
      ]}
    >
      <View style={styles.menuItemContent}>
        <View style={styles.menuItemInfo}>
          <Text style={styles.menuItemName}>{item.name}</Text>
          <Text style={styles.menuItemDescription}>{item.description}</Text>
          <View style={styles.menuItemMeta}>
            {item.is_vegetarian && (
              <View style={styles.vegetarianBadge}>
                <Ionicons name="leaf" size={12} color={COLORS.white} />
                <Text style={styles.vegetarianText}>Veg</Text>
              </View>
            )}
            {!item.is_available && (
              <View style={styles.unavailableBadge}>
                <Text style={styles.unavailableText}>Unavailable</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.menuItemPrice}>
          <Text style={styles.priceText}>
            {item.price.toLocaleString()} {item.currency}
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtonsContainer}>
      <Button
        title="Make Reservation"
        onPress={handleReservation}
        variant="primary"
        style={styles.actionButton}
        icon={<Ionicons name="calendar" size={20} color={COLORS.white} />}
      />
      <Button
        title="Order Food"
        onPress={handleOrder}
        variant="secondary"
        style={styles.actionButton}
        icon={<Ionicons name="restaurant" size={20} color={COLORS.white} />}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {renderRestaurantImage()}
      {renderHeader()}
      
      <AnimatedScrollView 
        ref={scrollViewRef}
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {renderDescription()}
        {renderCategoryTabs()}
        
        <Animated.View style={[styles.menuContainer, animatedMenuStyle]}>
          <Text style={styles.menuTitle}>Menu</Text>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading menu...</Text>
            </View>
          ) : (
            <>
              {filteredMenuItems.map((item, index) => renderMenuItem({ item, index }))}
              {filteredMenuItems.length === 0 && (
                <View style={styles.emptyMenuContainer}>
                  <Text style={styles.emptyMenuText}>No items in this category</Text>
                </View>
              )}
            </>
          )}
        </Animated.View>
        
        <View style={styles.bottomSpacer} />
      </AnimatedScrollView>
      
      {renderActionButtons()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.45,
  },
  restaurantImage: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: 50,
    paddingHorizontal: SIZES.padding,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  headerContent: {
    paddingTop: height * 0.2,
  },
  restaurantName: {
    ...FONTS.h1,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: 4,
  },
  restaurantCuisine: {
    ...FONTS.body1,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SIZES.padding,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    ...FONTS.body2,
    color: COLORS.white,
    fontWeight: '600',
    marginLeft: 4,
  },
  reviewsText: {
    ...FONTS.body3,
    color: COLORS.white,
    opacity: 0.8,
    marginLeft: 4,
  },
  priceRange: {
    ...FONTS.body2,
    color: COLORS.white,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    marginTop: height * 0.4,
  },
  descriptionContainer: {
    padding: SIZES.padding,
    backgroundColor: COLORS.surface,
    margin: SIZES.margin,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  descriptionTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding,
  },
  descriptionText: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SIZES.padding,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    ...FONTS.body2,
    color: COLORS.primary,
    marginLeft: 4,
  },
  categoryTabsContainer: {
    marginHorizontal: SIZES.margin,
    marginBottom: SIZES.padding,
  },
  categoryTabsContent: {
    paddingHorizontal: SIZES.padding,
    gap: SIZES.padding,
  },
  categoryTab: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.light,
  },
  categoryTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryTabText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  categoryTabTextActive: {
    color: COLORS.white,
  },
  menuContainer: {
    paddingHorizontal: SIZES.padding,
  },
  menuTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding,
  },
  menuItem: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SIZES.padding,
    marginBottom: SIZES.padding,
    ...SHADOWS.medium,
  },
  menuItemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  menuItemInfo: {
    flex: 1,
    marginRight: SIZES.padding,
  },
  menuItemName: {
    ...FONTS.body1,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuItemDescription: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  menuItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vegetarianBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    gap: 4,
  },
  vegetarianText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: '600',
  },
  unavailableBadge: {
    backgroundColor: COLORS.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  unavailableText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: '600',
  },
  menuItemPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    ...FONTS.body1,
    color: COLORS.primary,
    fontWeight: '700',
  },
  loadingContainer: {
    padding: SIZES.padding * 2,
    alignItems: 'center',
  },
  loadingText: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
  },
  emptyMenuContainer: {
    padding: SIZES.padding * 2,
    alignItems: 'center',
  },
  emptyMenuText: {
    ...FONTS.body2,
    color: COLORS.textSecondary,
  },
  actionButtonsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: SIZES.padding,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    gap: SIZES.padding,
    ...SHADOWS.dark,
  },
  actionButton: {
    flex: 1,
  },
  bottomSpacer: {
    height: 100,
  },
});
