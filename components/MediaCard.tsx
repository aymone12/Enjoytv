import { useState, useRef, useEffect } from 'react';
import { Pressable, Text, View, StyleSheet, Image, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Film, Star } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { img } from '@/services/tmdb';
import type { MovieResult, TVResult } from '@/services/tmdb';

interface MediaCardProps {
  item: MovieResult | TVResult;
  type: 'movie' | 'tv';
  width: number;
  onPress: () => void;
  progress?: number;
  episodeLabel?: string;
}

export function MediaCard({ item, type, width, onPress, progress, episodeLabel }: MediaCardProps) {
  const [error, setError] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const height = Math.round(width * 1.5);
  const title = type === 'movie' ? (item as MovieResult).title : (item as TVResult).name;
  const posterUrl = img.poster(item.poster_path);

  useEffect(() => {
    if (progress !== undefined && progress > 0) {
      progressAnim.setValue(0);
      Animated.timing(progressAnim, {
        toValue: Math.min(progress, 100),
        duration: 600,
        useNativeDriver: false,
      }).start();
    }
  }, [progress, progressAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  const animatedProgressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [0, width],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, { width, height, borderRadius: 12 }]}
        testID="media-card"
      >
        {error || !posterUrl ? (
          <View style={[styles.fallback, { width, height }]}>
            <Film size={22} color={COLORS.grayDark} />
          </View>
        ) : (
          <Image
            source={{ uri: posterUrl }}
            style={[styles.image, { width, height }]}
            resizeMode="cover"
            onError={() => setError(true)}
          />
        )}

        <LinearGradient
          colors={['transparent', 'rgba(13,13,13,0.95)']}
          locations={[0.55, 1]}
          style={styles.gradient}
        />

        <View style={styles.cardInfo}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {item.vote_average > 0 && (
            <View style={styles.ratingRow}>
              <Star size={10} color={COLORS.gold} fill={COLORS.gold} />
              <Text style={styles.ratingText}>{item.vote_average.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {episodeLabel ? (
          <View style={styles.episodeBadge}>
            <Text style={styles.episodeBadgeText}>{episodeLabel}</Text>
          </View>
        ) : null}

        {progress !== undefined && progress > 0 && (
          <View style={styles.progressContainer}>
            <Animated.View
              style={[
                styles.progressBar,
                { width: animatedProgressWidth },
              ]}
            />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  image: {
    borderRadius: 12,
  },
  fallback: {
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  cardInfo: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
  },
  title: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: '600' as const,
    marginBottom: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '600' as const,
  },
  episodeBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(13,13,13,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  episodeBadgeText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#2A2A2A',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: 2,
    backgroundColor: COLORS.red,
  },
});
