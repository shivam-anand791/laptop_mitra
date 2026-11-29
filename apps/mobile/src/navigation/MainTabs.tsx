import { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import HomeScreen from '../screens/main/HomeScreen';
import StoreScreen from '../screens/main/StoreScreen';
import WishlistScreen from '../screens/main/WishlistScreen';
import CartScreen from '../screens/main/CartScreen';
import AccountScreen from '../screens/main/AccountScreen';
import { useCart, useTickets } from '../hooks/useApi';
import { useAuth } from '../providers/AuthProvider';
import { useTheme } from '../theme/ThemeContext';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabConfig {
  name: keyof MainTabParamList;
  label: string;
  iconOutline: keyof typeof Ionicons.glyphMap;
  iconFilled: keyof typeof Ionicons.glyphMap;
}

const TAB_CONFIGS: TabConfig[] = [
  { name: 'Home', label: 'Home', iconOutline: 'home-outline', iconFilled: 'home' },
  { name: 'Store', label: 'Store', iconOutline: 'storefront-outline', iconFilled: 'storefront' },
  { name: 'Wishlist', label: 'Wishlist', iconOutline: 'heart-outline', iconFilled: 'heart' },
  { name: 'Cart', label: 'Cart', iconOutline: 'cart-outline', iconFilled: 'cart' },
  { name: 'Account', label: 'Account', iconOutline: 'person-outline', iconFilled: 'person' },
];

function FloatingTabBarItem({
  config,
  isFocused,
  onPress,
  onLongPress,
  cartCount,
  accountUnreadCount,
}: {
  config: TabConfig;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  cartCount: number;
  accountUnreadCount: number;
}) {
  const { colors, isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isFocused ? 1.05 : 1,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  }, [isFocused, scaleAnim]);

  const handlePress = () => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    onPress();
  };

  const activeColor = '#FFFFFF';
  const inactiveColor = isDark ? '#8E9491' : '#737875';
  const iconColor = isFocused ? activeColor : inactiveColor;

  return (
    <TouchableOpacity
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={`${config.label} tab`}
      onPress={handlePress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={[
        styles.tabItem,
        isFocused && [
          styles.activeTabItem,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
        ],
      ]}
    >
      <Animated.View style={[styles.tabContent, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.iconWrapper}>
          <Ionicons
            name={isFocused ? config.iconFilled : config.iconOutline}
            size={20}
            color={iconColor}
          />

          {/* Cart Badge */}
          {config.name === 'Cart' && cartCount > 0 && (
            <View style={[styles.badge, { backgroundColor: isFocused ? '#FFFFFF' : colors.primary }]}>
              <Text style={[styles.badgeText, { color: isFocused ? colors.primary : '#FFFFFF' }]}>
                {cartCount > 99 ? '99+' : cartCount}
              </Text>
            </View>
          )}

          {/* Account Unread Badge */}
          {config.name === 'Account' && accountUnreadCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.danger }]}>
              <Text style={styles.badgeText}>
                {accountUnreadCount > 99 ? '99+' : accountUnreadCount}
              </Text>
            </View>
          )}
        </View>

        <Text
          style={[
            styles.tabLabel,
            {
              color: iconColor,
              fontWeight: isFocused ? '700' : '500',
            },
          ]}
          numberOfLines={1}
        >
          {config.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

function FloatingPillTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { isAuthenticated, isGuest } = useAuth();
  const canFetch = Boolean(isAuthenticated && !isGuest);

  const currentTabName = state.routes[state.index]?.name;
  const { data: cart } = useCart({ enabled: canFetch && currentTabName === 'Cart' });
  const cartCount =
    cart?.itemCount ??
    cart?.items?.reduce((sum: number, item: { quantity?: number }) => sum + (item.quantity || 1), 0) ??
    0;

  const { data: tickets } = useTickets(undefined, { enabled: canFetch && currentTabName === 'Account' });
  const accountUnreadCount = Array.isArray(tickets)
    ? tickets.filter((t: { hasUnread?: boolean }) => t.hasUnread).length
    : 0;

  const bottomPosition = Platform.OS === 'ios' ? Math.max(insets.bottom, 12) : 16;

  return (
    <View
      style={[
        styles.floatingContainer,
        {
          bottom: bottomPosition,
          backgroundColor: colors.pillBg,
          borderColor: colors.pillBorder,
          shadowOpacity: isDark ? 0.5 : 0.12,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const config = TAB_CONFIGS.find((c) => c.name === route.name) ?? {
          name: route.name as keyof MainTabParamList,
          label: route.name,
          iconOutline: 'ellipse-outline',
          iconFilled: 'ellipse',
        };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <FloatingTabBarItem
            key={route.key}
            config={config}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
            cartCount={cartCount}
            accountUnreadCount={accountUnreadCount}
          />
        );
      })}
    </View>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingPillTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Store" component={StoreScreen} />
      <Tab.Screen name="Wishlist" component={WishlistScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 62,
    borderRadius: 999, // Floating Pill
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 24, // Capsule highlight
    marginHorizontal: 2,
    minHeight: 46,
  },
  activeTabItem: {
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 26,
    minHeight: 24,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
