import { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '@/constants/theme';

interface ShimmerCardProps {
  width: number;
}

export function ShimmerCard({ width }: ShimmerCardProps) {
  const height = width * 1.5;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [shimmerAnim]);

  const backgroundColor = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1E1E1E', '#2A2A2A'],
  });

  return (
    <Animated.View style={[styles.container, { width, height, backgroundColor }]} />
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.md,
  },
});
