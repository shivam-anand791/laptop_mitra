import { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = 4, style }: SkeletonProps) {
  const { isDark } = useTheme();
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.75],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          opacity,
          backgroundColor: isDark ? '#2A2E2C' : '#E2E8F0',
        },
        style,
      ]}
    />
  );
}

export function ProductCardSkeleton() {
  const { isDark } = useTheme();
  return (
    <View
      style={[
        cardStyles.card,
        {
          backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
        },
      ]}
    >
      <Skeleton width="100%" height={140} borderRadius={0} />
      <View style={cardStyles.info}>
        <Skeleton width="40%" height={10} />
        <Skeleton width="90%" height={14} borderRadius={3} />
        <Skeleton width="50%" height={16} borderRadius={3} />
        <Skeleton width="30%" height={10} />
      </View>
    </View>
  );
}

export function ProductListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View style={listStyles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </View>
  );
}

export function ProductDetailSkeleton() {
  const { isDark } = useTheme();
  return (
    <View style={[detailStyles.container, { backgroundColor: isDark ? '#0E100F' : '#FAF8F5' }]}>
      <Skeleton width="100%" height={280} borderRadius={0} />
      <View style={detailStyles.content}>
        <Skeleton width="40%" height={12} />
        <Skeleton width="85%" height={22} borderRadius={4} />
        <Skeleton width="35%" height={26} borderRadius={4} />
        <Skeleton width="100%" height={14} />
        <Skeleton width="100%" height={14} />
        <Skeleton width="70%" height={14} />
      </View>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  info: {
    padding: 10,
    gap: 6,
  },
});

const listStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 12,
    gap: 12,
  },
});

const detailStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    gap: 12,
  },
});
