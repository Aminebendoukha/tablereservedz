import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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
import { HomeScreen } from '../screens/Home';
import { SearchScreen } from '../screens/Search';
import { ReservationsScreen } from '../screens/Reservations';
import { OrdersScreen } from '../screens/Orders';
import { ProfileScreen } from '../screens/Profile';

const Tab = createBottomTabNavigator();

interface TabBarIconProps {
  focused: boolean;
  color: string;
  size: number;
  icon: string;
  label: string;
}

const TabBarIcon: React.FC<TabBarIconProps> = ({ focused, color, size, icon, label }) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  React.useEffect(() => {
    if (focused) {
      scale.value = withSpring(1.2, ANIMATIONS.spring);
      translateY.value = withSpring(-8, ANIMATIONS.spring);
    } else {
      scale.value = withSpring(1, ANIMATIONS.spring);
      translateY.value = withSpring(0, ANIMATIONS.spring);
    }
  }, [focused]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
      ] as any,
    };
  });

  const textOpacity = useSharedValue(focused ? 1 : 0.6);

  React.useEffect(() => {
    textOpacity.value = withTiming(focused ? 1 : 0.6, { duration: 200 });
  }, [focused]);

  const animatedTextStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
    };
  });

  return (
    <Animated.View style={[styles.tabItem, animatedStyle]}>
      <View style={styles.iconContainer}>
        <Text style={[styles.icon, { color, fontSize: size }]}>{icon}</Text>
        {focused && (
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            style={styles.activeIndicator}
          />
        )}
      </View>
      <Animated.Text style={[styles.label, animatedTextStyle, { color }]}>
        {label}
      </Animated.Text>
    </Animated.View>
  );
};

// All screen components are now imported above

export const BottomTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <LinearGradient
            colors={[COLORS.surface, COLORS.background]}
            style={styles.tabBarBackground}
          />
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              focused={focused}
              color={color}
              size={size}
              icon="🏠"
              label="Home"
            />
          ),
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{
          tabBarLabel: 'Search',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              focused={focused}
              color={color}
              size={size}
              icon="🔍"
              label="Search"
            />
          ),
        }}
      />
      <Tab.Screen
        name="ReservationsTab"
        component={ReservationsScreen}
        options={{
          tabBarLabel: 'Reservations',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              focused={focused}
              color={color}
              size={size}
              icon="📅"
              label="Reservations"
            />
          ),
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              focused={focused}
              color={color}
              size={size}
              icon="🍽️"
              label="Orders"
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              focused={focused}
              color={color}
              size={size}
              icon="👤"
              label="Profile"
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    paddingBottom: 10,
    paddingTop: 10,
    ...SHADOWS.dark,
  },
  tabBarBackground: {
    flex: 1,
  },
  tabBarLabel: {
    ...FONTS.body4,
    fontWeight: '600',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  icon: {
    fontWeight: 'bold',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  label: {
    ...FONTS.body4,
    fontWeight: '600',
  },
});
