import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Switch,
  Dimensions,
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
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SIZES, SHADOWS, ANIMATIONS, BORDER_RADIUS, SPACING } from '../theme';
import { Button } from '../components/Button';

const { width, height } = Dimensions.get('window');

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string;
  address: string;
  city: string;
  country: string;
  preferences: {
    notifications: boolean;
    emailUpdates: boolean;
    pushNotifications: boolean;
    darkMode: boolean;
    language: string;
  };
  stats: {
    totalOrders: number;
    totalReservations: number;
    favoriteRestaurants: number;
    memberSince: string;
  };
}

interface MenuItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  iconColor: string;
  action: () => void;
  showBadge?: boolean;
  badgeText?: string;
  showArrow?: boolean;
  showSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
}

export function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(30);
  const profileCardScale = useSharedValue(0.9);
  const menuOpacity = useSharedValue(0);
  const menuTranslateY = useSharedValue(50);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadUserProfile();
    
    // Start animations
    headerOpacity.value = withTiming(1, { duration: 800 });
    headerTranslateY.value = withSpring(0, ANIMATIONS.spring);
    
    profileCardScale.value = withDelay(200, withSpring(1, ANIMATIONS.springBouncy));
    menuOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    menuTranslateY.value = withDelay(400, withSpring(0, ANIMATIONS.spring));
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock user data
      const mockUser: UserProfile = {
        id: '1',
        firstName: 'Ahmed',
        lastName: 'Benzerga',
        email: 'ahmed.benzerga@example.com',
        phone: '+213 123 456 789',
        avatar: 'https://picsum.photos/200/200?random=user',
        address: '123 Rue de la Paix',
        city: 'Algiers',
        country: 'Algeria',
        preferences: {
          notifications: true,
          emailUpdates: false,
          pushNotifications: true,
          darkMode: false,
          language: 'English',
        },
        stats: {
          totalOrders: 24,
          totalReservations: 12,
          favoriteRestaurants: 8,
          memberSince: '2023-01-15',
        },
      };

      setUser(mockUser);
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Error loading user profile:', error);
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Login');
  };

  const handleLogout = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          onPress: () => {
            setIsLoggedIn(false);
            setUser(null);
            runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
          }
        },
      ]
    );
  };

  const handleEditProfile = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Edit Profile', 'Profile editing will be implemented soon.');
  };

  const handleChangePassword = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Change Password', 'Password change will be implemented soon.');
  };

  const handlePaymentMethods = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Payment Methods', 'Payment methods management will be implemented soon.');
  };

  const handleAddresses = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Addresses', 'Address management will be implemented soon.');
  };

  const handleNotifications = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Notifications', 'Notification settings will be implemented soon.');
  };

  const handlePrivacy = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Privacy', 'Privacy settings will be implemented soon.');
  };

  const handleHelp = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Help & Support', 'Help and support will be implemented soon.');
  };

  const handleAbout = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('About', 'TableReserveDZ v1.0.0\n\nA modern restaurant reservation and food ordering app for Algeria.');
  };

  const handleLanguageChange = () => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Language', 'Language selection will be implemented soon.');
  };

  const handleDarkModeToggle = (value: boolean) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    if (user) {
      setUser({
        ...user,
        preferences: {
          ...user.preferences,
          darkMode: value,
        },
      });
    }
  };

  const handleNotificationToggle = (value: boolean) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    if (user) {
      setUser({
        ...user,
        preferences: {
          ...user.preferences,
          notifications: value,
        },
      });
    }
  };

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const animatedProfileCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: profileCardScale.value }],
  }));

  const animatedMenuStyle = useAnimatedStyle(() => ({
    opacity: menuOpacity.value,
    transform: [{ translateY: menuTranslateY.value }],
  }));

  const renderGuestProfile = () => (
    <Animated.View style={[styles.profileCard, animatedProfileCardStyle]}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.profileCardGradient}
      >
        <View style={styles.profileCardContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={40} color={COLORS.white} />
            </View>
          </View>
          
          <Text style={styles.guestTitle}>Welcome Guest</Text>
          <Text style={styles.guestSubtitle}>Sign in to access your profile</Text>
          
          <Button
            title="Sign In"
            onPress={handleLogin}
            variant="secondary"
            style={styles.loginButton}
            icon={<Ionicons name="log-in" size={20} color={COLORS.white} />}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const renderUserProfile = () => (
    <Animated.View style={[styles.profileCard, animatedProfileCardStyle]}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.profileCardGradient}
      >
        <View style={styles.profileCardContent}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: user?.avatar }} style={styles.avatar} />
            <TouchableOpacity style={styles.editAvatarButton}>
              <Ionicons name="camera" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{user?.stats.totalOrders}</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{user?.stats.totalReservations}</Text>
              <Text style={styles.statLabel}>Reservations</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{user?.stats.favoriteRestaurants}</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
          </View>
          
          <Button
            title="Edit Profile"
            onPress={handleEditProfile}
            variant="secondary"
            size="small"
            style={styles.editProfileButton}
            icon={<Ionicons name="create" size={16} color={COLORS.white} />}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const renderMenuItem = (item: MenuItem, index: number) => (
    <Animated.View
      key={item.id}
      style={[
        styles.menuItem,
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
        style={styles.menuItemContent}
        onPress={item.action}
        activeOpacity={0.7}
      >
        <View style={styles.menuItemLeft}>
          <View style={[styles.menuItemIcon, { backgroundColor: item.iconColor }]}>
            <Ionicons name={item.icon as any} size={20} color={COLORS.white} />
          </View>
          <View style={styles.menuItemText}>
            <Text style={styles.menuItemTitle}>{item.title}</Text>
            {item.subtitle && (
              <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
            )}
          </View>
        </View>
        
        <View style={styles.menuItemRight}>
          {item.showBadge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.badgeText}</Text>
            </View>
          )}
          
          {item.showSwitch && (
            <Switch
              value={item.switchValue}
              onValueChange={item.onSwitchChange}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          )}
          
          {item.showArrow && (
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderMenuSection = (title: string, items: MenuItem[]) => (
    <View style={styles.menuSection}>
      <Text style={styles.menuSectionTitle}>{title}</Text>
      <View style={styles.menuItemsContainer}>
        {items.map((item, index) => renderMenuItem(item, index))}
      </View>
    </View>
  );

  const getMenuItems = (): { title: string; items: MenuItem[] }[] => {
    if (!user) return [];

    return [
      {
        title: 'Account',
        items: [
          {
            id: 'edit-profile',
            title: 'Edit Profile',
            subtitle: 'Update your personal information',
            icon: 'person',
            iconColor: COLORS.primary,
            action: handleEditProfile,
            showArrow: true,
          },
          {
            id: 'change-password',
            title: 'Change Password',
            subtitle: 'Update your password',
            icon: 'lock-closed',
            iconColor: COLORS.warning,
            action: handleChangePassword,
            showArrow: true,
          },
          {
            id: 'payment-methods',
            title: 'Payment Methods',
            subtitle: 'Manage your payment options',
            icon: 'card',
            iconColor: COLORS.success,
            action: handlePaymentMethods,
            showArrow: true,
          },
          {
            id: 'addresses',
            title: 'Addresses',
            subtitle: 'Manage your delivery addresses',
            icon: 'location',
            iconColor: COLORS.info,
            action: handleAddresses,
            showArrow: true,
          },
        ],
      },
      {
        title: 'Preferences',
        items: [
          {
            id: 'notifications',
            title: 'Notifications',
            subtitle: 'Manage your notification preferences',
            icon: 'notifications',
            iconColor: COLORS.primary,
            action: handleNotifications,
            showSwitch: true,
            switchValue: user.preferences.notifications,
            onSwitchChange: handleNotificationToggle,
          },
          {
            id: 'dark-mode',
            title: 'Dark Mode',
            subtitle: 'Switch between light and dark themes',
            icon: 'moon',
            iconColor: COLORS.secondary,
            action: () => {},
            showSwitch: true,
            switchValue: user.preferences.darkMode,
            onSwitchChange: handleDarkModeToggle,
          },
          {
            id: 'language',
            title: 'Language',
            subtitle: user.preferences.language,
            icon: 'language',
            iconColor: COLORS.info,
            action: handleLanguageChange,
            showArrow: true,
          },
        ],
      },
      {
        title: 'Support',
        items: [
          {
            id: 'help',
            title: 'Help & Support',
            subtitle: 'Get help and contact support',
            icon: 'help-circle',
            iconColor: COLORS.warning,
            action: handleHelp,
            showArrow: true,
          },
          {
            id: 'privacy',
            title: 'Privacy Policy',
            subtitle: 'Read our privacy policy',
            icon: 'shield-checkmark',
            iconColor: COLORS.success,
            action: handlePrivacy,
            showArrow: true,
          },
          {
            id: 'about',
            title: 'About',
            subtitle: 'App version and information',
            icon: 'information-circle',
            iconColor: COLORS.info,
            action: handleAbout,
            showArrow: true,
          },
        ],
      },
    ];
  };

  const renderLogoutButton = () => (
    <View style={styles.logoutSection}>
      <Button
        title="Logout"
        onPress={handleLogout}
        variant="danger"
        style={styles.logoutButton}
        icon={<Ionicons name="log-out" size={20} color={COLORS.white} />}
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
            <Text style={styles.headerTitle}>Profile</Text>
            <Text style={styles.headerSubtitle}>Manage your account</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        {isLoggedIn && user ? renderUserProfile() : renderGuestProfile()}

        {/* Menu Items */}
        {isLoggedIn && user && (
          <Animated.View style={[styles.menuContainer, animatedMenuStyle]}>
            {getMenuItems().map((section, sectionIndex) => (
              <View key={sectionIndex}>
                {renderMenuSection(section.title, section.items)}
              </View>
            ))}
            
            {renderLogoutButton()}
          </Animated.View>
        )}
        
        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  content: {
    flex: 1,
  },
  profileCard: {
    marginHorizontal: SIZES.padding,
    marginTop: -SIZES.padding,
    marginBottom: SIZES.padding,
  },
  profileCardGradient: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SIZES.padding * 1.5,
    ...SHADOWS.dark,
  },
  profileCardContent: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SIZES.padding,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  userName: {
    ...FONTS.h2,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: SIZES.padding / 2,
  },
  userEmail: {
    ...FONTS.body2,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SIZES.padding,
  },
  guestTitle: {
    ...FONTS.h2,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: SIZES.padding / 2,
  },
  guestSubtitle: {
    ...FONTS.body2,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SIZES.padding,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    ...FONTS.h3,
    color: COLORS.white,
    fontWeight: '700',
  },
  statLabel: {
    ...FONTS.body3,
    color: COLORS.white,
    opacity: 0.8,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: SIZES.padding,
  },
  loginButton: {
    minWidth: 150,
  },
  editProfileButton: {
    minWidth: 150,
  },
  menuContainer: {
    paddingHorizontal: SIZES.padding,
  },
  menuSection: {
    marginBottom: SIZES.padding * 2,
  },
  menuSectionTitle: {
    ...FONTS.h4,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SIZES.padding,
    marginLeft: SIZES.padding / 2,
  },
  menuItemsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  menuItem: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SIZES.padding,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.padding,
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    ...FONTS.body2,
    color: COLORS.textPrimary,
    fontWeight: '600' as const,
    marginBottom: 2,
  },
  menuItemSubtitle: {
    ...FONTS.body3,
    color: COLORS.textSecondary,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.padding / 2,
  },
  badge: {
    backgroundColor: COLORS.error,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: '600',
  },
  logoutSection: {
    marginTop: SIZES.padding * 2,
  },
  logoutButton: {
    minWidth: 200,
  },
  bottomSpacer: {
    height: 100,
  },
});
