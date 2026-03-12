import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Animated } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Play, Film } from 'lucide-react-native';
import { COLORS, FONTS, SPACING } from '@/constants/theme';
import { getContinueWatching } from '@/services/storage';
import { img } from '@/services/tmdb';
import type { ContinueWatchingItem } from '@/services/storage';

const CARD_WIDTH = 110;
const CARD_HEIGHT = 165;

interface ContinueWatchingRowProps {
  filterType?: 'movie' | 'tv' | 'all';
  accentColor?: string;
}

function ContinueCard({ item, accentColor }: { item: ContinueWatchingItem; accentColor: string }) {
  const router = useRouter();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [imgError, setImgError] = useState(false);

  const savedPosterUrl = item.posterUrl && item.posterUrl.length > 0 ? item.posterUrl : null;
  const legacyPosterUrl = item.poster_path ? img.poster(item.poster_path) : null;
  const imageUrl = savedPosterUrl || legacyPosterUrl;

  useEffect(() => {
    if (item.percentage > 0) {
      progressAnim.setValue(0);
      Animated.timing(progressAnim, {
        toValue: Math.min(item.percentage, 100),
        duration: 600,
        useNativeDriver: false,
      }).start();
    }
  }, [item.percentage, progressAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  const handlePress = () => {
    const params = new URLSearchParams({
      tmdbId: String(item.id),
      mediaType: item.media_type,
      title: item.title,
      resumePosition: String(item.position),
    });
    if (item.season) params.set('season', String(item.season));
    if (item.episode) params.set('episode', String(item.episode));
    if (item.poster_path) params.set('poster', item.poster_path);
    if (item.backdrop_path) params.set('backdrop', item.backdrop_path);
    router.push(`/player?${params.toString()}`);
  };

  const animatedProgressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [0, CARD_WIDTH],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        {!imgError && imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.cardImage}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={[styles.cardImage, styles.cardFallback]}>
            <Film size={22} color={COLORS.grayDark} />
          </View>
        )}

        <View style={styles.cardGradient} />

        {item.media_type === 'tv' && item.season && item.episode && (
          <View style={styles.episodeBadge}>
            <Text style={styles.episodeBadgeText}>
              S{item.season} E{item.episode}
            </Text>
          </View>
        )}

        <View style={styles.cardBottom}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        </View>

        <View style={styles.playButtonWrap}>
          <View style={styles.playCircle}>
            <Play size={10} color={COLORS.white} fill={COLORS.white} />
          </View>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: animatedProgressWidth, backgroundColor: accentColor },
            ]}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function ContinueWatchingRow({ filterType = 'all', accentColor = COLORS.red }: ContinueWatchingRowProps) {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);
  const slideAnim = useRef(new Animated.Value(-20)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const loadItems = useCallback(async () => {
    const all = await getContinueWatching();
    const filtered = filterType === 'all' ? all : all.filter(i => i.media_type === filterType);
    const limited = filtered.slice(0, 20);
    setItems(limited);
    if (limited.length > 0) {
      slideAnim.setValue(-20);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  }, [filterType, slideAnim, opacityAnim]);

  useFocusEffect(
    useCallback(() => {
      void loadItems();
    }, [loadItems])
  );

  if (items.length === 0) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }], opacity: opacityAnim }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
          <Text style={styles.sectionTitle}>Continue Watching</Text>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((item) => (
          <ContinueCard key={`${item.media_type}-${item.id}`} item={item} accentColor={accentColor} />
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  header: {
    paddingHorizontal: SPACING.md,
    marginBottom: 10,
    marginTop: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accentBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  scrollContent: {
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    gap: 10,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  cardImage: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  cardFallback: {
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(0,0,0,0.0)',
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
  cardBottom: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 34,
  },
  cardTitle: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: '600' as const,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  playButtonWrap: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },
  playCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  progressTrack: {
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
  progressFill: {
    height: 2,
  },
});
