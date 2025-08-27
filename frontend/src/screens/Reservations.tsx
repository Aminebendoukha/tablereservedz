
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

interface Reservation {
  id: string;
  restaurantName: string;
  date: string;
  time: string;
  partySize: number;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  restaurantImage?: string;
  specialRequests?: string;
}

export function ReservationsScreen({ navigation }: any) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(30);
  const listOpacity = useSharedValue(0);
  const filterScale = useSharedValue(1);
  const fabScale = useSharedValue(0);

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadReservations();
    
    // Start animations
    headerOpacity.value = withTiming(1, { duration: 800 });
    headerTranslateY.value = withSpring(0, ANIMATIONS.spring);
    
    listOpacity.value = withDelay(300, withTiming(1, { duration: 600 }));
    fabScale.value = withDelay(500, withSpring(1, ANIMATIONS.springBouncy));
  }, []);

  const loadReservations = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data
      const mockReservations: Reservation[] = [
        {
          id: '1',
          restaurantName: 'Le Petit Paris',
          date: '2024-01-15',
          time: '19:00',
          partySize: 4,
          status: 'confirmed',
          restaurantImage: 'https://picsum.photos/100/100?random=1',
          specialRequests: 'Window seat preferred',
        },
        {
          id: '2',
          restaurantName: 'Casbah Restaurant',
          date: '2024-01-20',
          time: '20:30',
          partySize: 2,
          status: 'pending',
          restaurantImage: 'https://picsum.photos/100/100?random=2',
        },
        {
          id: '3',
          restaurantName: 'La Piazza',
          date: '2024-01-10',
          time: '18:00',
          partySize: 6,
          status: 'completed',
          restaurantImage: 'https://picsum.photos/100/100?random=3',
        },
        {
          id: '4',
          restaurantName: 'Sushi Bar',
          date: '2024-01-25',
          time: '19:30',
          partySize: 3,
          status: 'confirmed',
          restaurantImage: 'https://picsum.photos/100/100?random=4',
          specialRequests: 'Quiet corner table',
        },
        {
          id: '5',
          restaurantName: 'Burger House',
          date: '2024-01-08',
          time: '12:30',
          partySize: 5,
          status: 'cancelled',
          restaurantImage: 'https://picsum.photos/100/100?random=5',
        },
      ];

      setReservations(mockReservations);
    } catch (error) {
      console.error('Error loading reservations:', error);
      Alert.alert('Error', 'Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReservations();
    setRefreshing(false);
  };

  const handleNewReservation = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('HomeTab');
  };

  const handleReservationPress = useCallback((reservation: Reservation) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Reservation Details',
      `${reservation.restaurantName}\nDate: ${reservation.date}\nTime: ${reservation.time}\nParty Size: ${reservation.partySize}\nStatus: ${reservation.status}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Modify', onPress: () => console.log('Modify reservation') },
        { text: 'Cancel Reservation', onPress: () => handleCancelReservation(reservation.id) },
      ]
    );
  }, []);

  const handleCancelReservation = (id: string) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Cancel Reservation',
      'Are you sure you want to cancel this reservation?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => {
            setReservations(prev => prev.filter(r => r.id !== id));
            runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Reservation cancelled successfully');
          }
        },
      ]
    );
  };

  const handleFilterPress = (filter: 'all' | 'upcoming' | 'past') => {
    setSelectedFilter(filter);
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    
    // Animate filter selection
    filterScale.value = withSpring(0.95, ANIMATIONS.spring, () => {
      filterScale.value = withSpring(1, ANIMATIONS.spring);
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return COLORS.success;
      case 'pending': return COLORS.warning;
      case 'cancelled': return COLORS.error;
      case 'completed': return COLORS.info;
      default: return COLORS.gray;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'pending': return 'Pending';
      case 'cancelled': return 'Cancelled';
      case 'completed': return 'Completed';
      default: return 'Unknown';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'cancelled': return 'close-circle';
      case 'completed': return 'checkmark-done-circle';
      default: return 'help-circle';
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'upcoming') {
      return ['confirmed', 'pending'].includes(reservation.status);
    }
    if (selectedFilter === 'past') {
      return ['completed', 'cancelled'].includes(reservation.status);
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
          All ({reservations.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'upcoming' && styles.filterTabActive
        ]}
        onPress={() => handleFilterPress('upcoming')}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.filterTabText,
          selectedFilter === 'upcoming' && styles.filterTabTextActive
        ]}>
          Upcoming ({reservations.filter(r => ['confirmed', 'pending'].includes(r.status)).length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'past' && styles.filterTabActive
        ]}
        onPress={() => handleFilterPress('past')}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.filterTabText,
          selectedFilter === 'past' && styles.filterTabTextActive
        ]}>
          Past ({reservations.filter(r => ['completed', 'cancelled'].includes(r.status)).length})
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderReservationCard = ({ item, index }: { item: Reservation; index: number }) => (
    <Animated.View
      style={[
        styles.reservationCard,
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
        onPress={() => handleReservationPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>{item.restaurantName}</Text>
            <View style={styles.dateTimeContainer}>
              <Ionicons name="calendar" size={14} color={COLORS.textSecondary} />
              <Text style={styles.dateTimeText}>{item.date} at {item.time}</Text>
            </View>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Ionicons name={getStatusIcon(item.status) as any} size={12} color={COLORS.white} />
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          <View style={styles.partySizeContainer}>
            <Ionicons name="people" size={14} color={COLORS.primary} />
            <Text style={styles.partySizeText}>{item.partySize} people</Text>
          </View>
          
          {item.specialRequests && (
            <View style={styles.specialRequestsContainer}>
              <Ionicons name="chatbubble" size={14} color={COLORS.textSecondary} />
              <Text style={styles.specialRequestsText}>{item.specialRequests}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardActions}>
          <Button
            title="View Details"
            onPress={() => handleReservationPress(item)}
            variant="outline"
            size="small"
            style={styles.actionButton}
            icon={<Ionicons name="eye" size={14} color={COLORS.primary} />}
          />
          {['confirmed', 'pending'].includes(item.status) && (
            <Button
              title="Cancel"
              onPress={() => handleCancelReservation(item.id)}
              variant="danger"
              size="small"
              style={styles.actionButton}
              icon={<Ionicons name="close" size={14} color={COLORS.white} />}
            />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📅</Text>
      <Text style={styles.emptyTitle}>No Reservations</Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'all' 
          ? 'You haven\'t made any reservations yet'
          : `No ${selectedFilter} reservations found`
        }
      </Text>
      <Button
        title="Make a Reservation"
        onPress={handleNewReservation}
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
            <Text style={styles.headerTitle}>My Reservations</Text>
            <Text style={styles.headerSubtitle}>Manage your table bookings</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Content */}
      <Animated.View style={[styles.content, animatedListStyle]}>
        <FlatList
          ref={flatListRef}
          data={filteredReservations}
          renderItem={renderReservationCard}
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
        onPress={handleNewReservation}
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
  reservationCard: {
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
  dateTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateTimeText: {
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
  partySizeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  partySizeText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  specialRequestsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  specialRequestsText: {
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
