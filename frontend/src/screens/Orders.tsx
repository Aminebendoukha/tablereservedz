
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
  RefreshControl,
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
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { Button } from '../components/Button';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  currency: string;
}

interface Order {
  id: string;
  restaurantName: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  orderDate: string;
  estimatedDelivery?: string;
  restaurantImage?: string;
  deliveryAddress?: string;
}

export function OrdersScreen({ navigation }: any) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(30);
  const listOpacity = useSharedValue(0);
  const filterScale = useSharedValue(1);
  const fabScale = useSharedValue(0);

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadOrders();
    
    // Start animations
    headerOpacity.value = withTiming(1, { duration: 800 });
    headerTranslateY.value = withSpring(0, ANIMATIONS.spring);
    
    listOpacity.value = withDelay(300, withTiming(1, { duration: 600 }));
    fabScale.value = withDelay(500, withSpring(1, ANIMATIONS.springBouncy));
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data
      const mockOrders: Order[] = [
        {
          id: '1',
          restaurantName: 'Le Petit Paris',
          items: [
            { id: '1', name: 'Coq au Vin', quantity: 2, price: 3500, currency: 'DZD' },
            { id: '2', name: 'Crème Brûlée', quantity: 1, price: 800, currency: 'DZD' },
          ],
          totalAmount: 7800,
          currency: 'DZD',
          status: 'preparing',
          orderDate: '2024-01-15T18:30:00',
          estimatedDelivery: '2024-01-15T19:30:00',
          restaurantImage: 'https://picsum.photos/100/100?random=1',
          deliveryAddress: '123 Main St, Algiers',
        },
        {
          id: '2',
          restaurantName: 'Casbah Restaurant',
          items: [
            { id: '3', name: 'Couscous Royal', quantity: 1, price: 2500, currency: 'DZD' },
            { id: '4', name: 'Mint Tea', quantity: 2, price: 300, currency: 'DZD' },
          ],
          totalAmount: 3100,
          currency: 'DZD',
          status: 'confirmed',
          orderDate: '2024-01-15T19:00:00',
          estimatedDelivery: '2024-01-15T20:00:00',
          restaurantImage: 'https://picsum.photos/100/100?random=2',
          deliveryAddress: '456 Oak Ave, Algiers',
        },
        {
          id: '3',
          restaurantName: 'La Piazza',
          items: [
            { id: '5', name: 'Margherita Pizza', quantity: 1, price: 1800, currency: 'DZD' },
            { id: '6', name: 'Tiramisu', quantity: 1, price: 600, currency: 'DZD' },
          ],
          totalAmount: 2400,
          currency: 'DZD',
          status: 'delivered',
          orderDate: '2024-01-14T20:00:00',
          restaurantImage: 'https://picsum.photos/100/100?random=3',
          deliveryAddress: '789 Pine St, Algiers',
        },
        {
          id: '4',
          restaurantName: 'Sushi Bar',
          items: [
            { id: '7', name: 'California Roll', quantity: 2, price: 1200, currency: 'DZD' },
            { id: '8', name: 'Miso Soup', quantity: 1, price: 400, currency: 'DZD' },
          ],
          totalAmount: 2800,
          currency: 'DZD',
          status: 'cancelled',
          orderDate: '2024-01-13T19:30:00',
          restaurantImage: 'https://picsum.photos/100/100?random=4',
          deliveryAddress: '321 Elm St, Algiers',
        },
        {
          id: '5',
          restaurantName: 'Burger House',
          items: [
            { id: '9', name: 'Classic Burger', quantity: 2, price: 1200, currency: 'DZD' },
            { id: '10', name: 'French Fries', quantity: 1, price: 400, currency: 'DZD' },
          ],
          totalAmount: 2800,
          currency: 'DZD',
          status: 'ready',
          orderDate: '2024-01-15T20:30:00',
          estimatedDelivery: '2024-01-15T21:00:00',
          restaurantImage: 'https://picsum.photos/100/100?random=5',
          deliveryAddress: '654 Maple Dr, Algiers',
        },
      ];

      setOrders(mockOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handleNewOrder = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('HomeTab');
  };

  const handleOrderPress = useCallback((order: Order) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Order Details',
      `${order.restaurantName}\nTotal: ${order.totalAmount} ${order.currency}\nStatus: ${order.status}\nItems: ${order.items.length}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Track Order', onPress: () => console.log('Track order') },
        { text: 'Cancel Order', onPress: () => handleCancelOrder(order.id) },
      ]
    );
  }, []);

  const handleCancelOrder = (id: string) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => {
            setOrders(prev => prev.filter(o => o.id !== id));
            runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Order cancelled successfully');
          }
        },
      ]
    );
  };

  const handleReorder = (order: Order) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Reorder', `Reorder from ${order.restaurantName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reorder', onPress: () => console.log('Reorder') },
    ]);
  };

  const handleFilterPress = (filter: 'all' | 'active' | 'completed') => {
    setSelectedFilter(filter);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    
    // Animate filter selection
    filterScale.value = withSpring(0.95, ANIMATIONS.spring, () => {
      filterScale.value = withSpring(1, ANIMATIONS.spring);
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return COLORS.info;
      case 'preparing': return COLORS.warning;
      case 'ready': return COLORS.success;
      case 'delivered': return COLORS.success;
      case 'cancelled': return COLORS.error;
      case 'pending': return COLORS.gray;
      default: return COLORS.gray;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'preparing': return 'Preparing';
      case 'ready': return 'Ready';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      case 'pending': return 'Pending';
      default: return 'Unknown';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return 'checkmark-circle';
      case 'preparing': return 'restaurant';
      case 'ready': return 'checkmark-done-circle';
      case 'delivered': return 'checkmark-done-circle';
      case 'cancelled': return 'close-circle';
      case 'pending': return 'time';
      default: return 'help-circle';
    }
  };

  const filteredOrders = orders.filter(order => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'active') {
      return ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status);
    }
    if (selectedFilter === 'completed') {
      return ['delivered', 'cancelled'].includes(order.status);
    }
    return true;
  });

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const animatedListStyle = useAnimatedStyle(() => ({
    opacity: listOpacity.value,
  }));

  const animatedFilterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: filterScale.value }],
  }));

  const animatedFabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const renderFilterTabs = () => (
    <Animated.View style={[styles.filterContainer, animatedFilterStyle]}>
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'all' && styles.filterTabActive
        ]}
        onPress={() => handleFilterPress('all')}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.filterTabText,
          selectedFilter === 'all' && styles.filterTabTextActive
        ]}>
          All ({orders.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'active' && styles.filterTabActive
        ]}
        onPress={() => handleFilterPress('active')}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.filterTabText,
          selectedFilter === 'active' && styles.filterTabTextActive
        ]}>
          Active ({orders.filter(o => ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)).length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'completed' && styles.filterTabActive
        ]}
        onPress={() => handleFilterPress('completed')}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.filterTabText,
          selectedFilter === 'completed' && styles.filterTabTextActive
        ]}>
          Completed ({orders.filter(o => ['delivered', 'cancelled'].includes(o.status)).length})
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderOrderCard = ({ item, index }: { item: Order; index: number }) => (
    <Animated.View
      style={[
        styles.orderCard,
        {
          transform: [
            {
              translateY: withDelay(
                index * 50,
                withSpring(0, ANIMATIONS.spring)
              ),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.cardContent}
        onPress={() => handleOrderPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>{item.restaurantName}</Text>
            <View style={styles.orderDateContainer}>
              <Ionicons name="time" size={14} color={COLORS.textSecondary} />
              <Text style={styles.orderDateText as any}>
                {`${new Date(item.orderDate).toLocaleDateString()} at ${new Date(item.orderDate).toLocaleTimeString()}`}
              </Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Ionicons name={getStatusIcon(item.status) as any} size={12} color={COLORS.white} />
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          <View style={styles.itemsContainer}>
            <Ionicons name="list" size={14} color={COLORS.primary} />
            <Text style={styles.itemsText}>{item.items.length} items</Text>
          </View>
          
          <View style={styles.totalContainer}>
            <Ionicons name="card" size={14} color={COLORS.success} />
            <Text style={styles.totalText}>{item.totalAmount} {item.currency}</Text>
          </View>
          
          {item.deliveryAddress && (
            <View style={styles.addressContainer}>
              <Ionicons name="location" size={14} color={COLORS.textSecondary} />
              <Text style={styles.addressText}>{item.deliveryAddress}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardActions}>
          <Button
            title="View Details"
            onPress={() => handleOrderPress(item)}
            variant="outline"
            size="small"
            style={styles.actionButton}
            icon={<Ionicons name="eye" size={14} color={COLORS.primary} />}
          />
          {['pending', 'confirmed'].includes(item.status) && (
            <Button
              title="Cancel"
              onPress={() => handleCancelOrder(item.id)}
              variant="danger"
              size="small"
              style={styles.actionButton}
              icon={<Ionicons name="close" size={14} color={COLORS.white} />}
            />
          )}
          {['delivered', 'cancelled'].includes(item.status) && (
            <Button
              title="Reorder"
              onPress={() => handleReorder(item)}
              variant="secondary"
              size="small"
              style={styles.actionButton}
              icon={<Ionicons name="refresh" size={14} color={COLORS.white} />}
            />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🍽️</Text>
      <Text style={styles.emptyTitle}>No Orders</Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'all' 
          ? 'You haven\'t placed any orders yet'
          : `No ${selectedFilter} orders found`
        }
      </Text>
      <Button
        title="Order Food"
        onPress={handleNewOrder}
        variant="primary"
        style={styles.emptyButton}
        icon={<Ionicons name="add" size={20} color={COLORS.white} />}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Header */}
      <Animated.View style={[styles.header, animatedHeaderStyle]}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Orders</Text>
            <Text style={styles.headerSubtitle}>Track your food orders</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Content */}
      <Animated.View style={[styles.content, animatedListStyle]}>
        <FlatList
          ref={flatListRef}
          data={filteredOrders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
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
      </Animated.View>

      {/* Floating Action Button */}
      <AnimatedTouchableOpacity
        style={[styles.fab, animatedFabStyle]}
        onPress={handleNewOrder}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={24} color={COLORS.white} />
      </AnimatedTouchableOpacity>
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
  headerGradient: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SIZES.padding,
    ...SHADOWS.medium,
  },
  headerContent: {
    alignItems: 'center',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding,
    backgroundColor: COLORS.surface,
    marginTop: -SIZES.padding,
    marginHorizontal: SIZES.margin,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SIZES.padding / 2,
    paddingHorizontal: SIZES.padding / 2,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  filterTabTextActive: {
    color: COLORS.white,
  },
  content: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: SIZES.padding,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    marginVertical: SIZES.padding / 2,
    ...SHADOWS.medium,
    overflow: 'hidden',
  },
  cardContent: {
    padding: SIZES.padding,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.padding,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 4,
  },
  orderDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderDateText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    gap: 4,
  },
  statusText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: '600',
  },
  cardDetails: {
    marginBottom: SIZES.padding,
  },
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemsText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  totalText: {
    ...FONTS.body2,
    color: COLORS.success,
    fontWeight: '600',
    marginLeft: 4,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  addressText: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
    marginLeft: 4,
    fontStyle: 'italic',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SIZES.padding,
  },
  actionButton: {
    flex: 1,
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
    minWidth: 200,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.dark,
  },
  footer: {
    height: 20,
  },
});
