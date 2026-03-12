import { useEffect, useState, useRef, useCallback } from 'react';
import { Text, View, Pressable, StyleSheet, Image, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Plus } from 'lucide-react-native';
import { COLORS, SPACING, RADIUS } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { img } from '@/services/tmdb';
import type { MovieResult, TVResult } from '@/services/tmdb';
import { useTranslation } from '@/services/i18n';

interface HeroBannerProps {
  items: (MovieResult | TVResult)[];
  type: 'movie' | 'tv';
  onPlay: (item: MovieResult | TVResult) => void;
  onAddWatchlist?: (item: MovieResult | TVResult) => void;
  accentColor?: string;
}

export function HeroBanner({ items, type, onPlay, onAddWatchlist, accentColor = COLORS.red }: HeroBannerProps) {
  const [index, setIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const dotWidths = useRef(items.slice(0, 5).map((_, i) => new Animated.Value(i === 0 ? 24 : 7))).current;
  const { heroHeight } = useLayout();
  const { t } = useTranslation();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cycleHero = useCallback(() => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      setIndex((prev) => {
        const next = (prev + 1) % items.length;
        dotWidths.forEach((dw, i) => {
          Animated.timing(dw, {
            toValue: i === next ? 24 : 7,
            duration: 300,
            useNativeDriver: false,
          }).start();
        });
        return next;
      });
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    });
  }, [items.length, fadeAnim, dotWidths]);

  useEffect(() => {
    intervalRef.current = setInterval(cycleHero, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [cycleHero]);

  if (!items.length) return null;

  const item = items[index];
  const title = type === 'movie' ? (item as MovieResult).title : (item as TVResult).name;
  const backdropUrl = img.backdrop(item.backdrop_path);
  const genres = item.genre_ids?.slice(0, 3).map(id => {
    const genreMap: Record<number, string> = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
      80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
      14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
      9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 53: 'Thriller',
      10752: 'War', 37: 'Western', 10759: 'Action', 10762: 'Kids',
      10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi', 10766: 'Soap',
      10767: 'Talk', 10768: 'War',
    };
    return genreMap[id] ?? '';
  }).filter(Boolean) ?? [];

  return (
    <View style={[styles.container, { height: heroHeight }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        {backdropUrl ? (
          <Image source={{ uri: backdropUrl }} style={styles.backdrop} resizeMode="cover" />
        ) : (
          <View style={styles.backdropFallback} />
        )}
      </Animated.View>

      <LinearGradient
        colors={['transparent', 'rgba(13,13,13,0.0)', 'rgba(13,13,13,0.5)', COLORS.background]}
        locations={[0, 0.25, 0.6, 1]}
        style={styles.gradient}
      />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>

        {genres.length > 0 && (
          <View style={styles.genreRow}>
            {genres.map((g, i) => (
              <View key={i} style={styles.genrePill}>
                <Text style={styles.genreText}>{g}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.buttonRow}>
          <Pressable style={[styles.playButton, { backgroundColor: accentColor }]} onPress={() => onPlay(item)}>
            <Play size={16} color={COLORS.white} fill={COLORS.white} />
            <Text style={styles.playText}>{t('detail.playNow')}</Text>
          </Pressable>
          {onAddWatchlist && (
            <Pressable style={styles.watchlistButton} onPress={() => onAddWatchlist(item)}>
              <Plus size={16} color={COLORS.white} />
              <Text style={styles.watchlistText}>{t('watchlist.title')}</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.dots}>
          {items.slice(0, 5).map((_, i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  width: dotWidths[i],
                  backgroundColor: i === index ? accentColor : '#555555',
                  borderRadius: 3.5,
                },
              ]}
            />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.card,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
  },
  content: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: '700' as const,
    marginBottom: 8,
    letterSpacing: -0.3,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  genreRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  genrePill: {
    backgroundColor: 'rgba(36,36,36,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 0.5,
    borderColor: '#2A2A2A',
  },
  genreText: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: '500' as const,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: 12,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: RADIUS.full,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  playText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  watchlistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    backgroundColor: 'rgba(36,36,36,0.9)',
  },
  watchlistText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600' as const,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    marginTop: 10,
  },
  dot: {
    height: 7,
  },
});
