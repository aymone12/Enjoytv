import { useState, useRef, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Animated, Dimensions, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { ChevronLeft, Film, TrendingUp, Star as StarIcon, Clock } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants/theme';
import { Movies, TV } from '@/services/tmdb';
import { MediaCard } from '@/components/MediaCard';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';

import type { MovieResult, TVResult } from '@/services/tmdb';

const FILTERS = ['popular', 'top_rated', 'newest'] as const;
type FilterType = (typeof FILTERS)[number];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MOVIE_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  27: 'Horror',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
};

const FILTER_ICONS: Record<FilterType, typeof TrendingUp> = {
  popular: TrendingUp,
  top_rated: StarIcon,
  newest: Clock,
};

interface GenrePageResponse {
  results: (MovieResult | TVResult)[];
  page: number;
  total_pages: number;
  total_results: number;
}

export default function GenreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const genreId = parseInt(id);
  const genreName = MOVIE_GENRES[genreId] || 'Genre';
  const { columns } = useLayout();
  const { t } = useTranslation();
  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [filter, setFilter] = useState<FilterType>('popular');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const GAP = 10;
  const PADDING = SPACING.md;
  const gridCardWidth = Math.floor((SCREEN_WIDTH - PADDING * 2 - GAP * (columns - 1)) / columns);

  const sortBy = filter === 'newest' ? 'release_date.desc' : filter === 'top_rated' ? 'vote_average.desc' : 'popularity.desc';

  const moviesQuery = useInfiniteQuery<GenrePageResponse, Error>({
    queryKey: ['genre', 'movies', genreId, filter],
    queryFn: ({ pageParam }) => Movies.byGenre(genreId, sortBy, pageParam as number) as Promise<GenrePageResponse>,
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.page < lastPage.total_pages && lastPage.results.length > 0) {
        return pages.length + 1;
      }
      return undefined;
    },
    enabled: mediaType === 'movie',
  });

  const tvQuery = useInfiniteQuery<GenrePageResponse, Error>({
    queryKey: ['genre', 'tv', genreId, filter],
    queryFn: ({ pageParam }) => TV.byGenre(genreId, sortBy, pageParam as number) as Promise<GenrePageResponse>,
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.page < lastPage.total_pages && lastPage.results.length > 0) {
        return pages.length + 1;
      }
      return undefined;
    },
    enabled: mediaType === 'tv',
  });

  const movieItems = moviesQuery.data?.pages.flatMap((p) => p.results) ?? [];
  const tvItems = tvQuery.data?.pages.flatMap((p) => p.results) ?? [];
  const items: (MovieResult | TVResult)[] = mediaType === 'movie' ? movieItems : tvItems;
  const currentQuery = mediaType === 'movie' ? moviesQuery : tvQuery;

  const totalResults = currentQuery.data?.pages[0]?.total_results ?? items.length;

  const animateTransition = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0.3, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 8, useNativeDriver: true }),
      ]).start();
    });
  }, [fadeAnim, scaleAnim]);

  const handleMediaTypeChange = (type: 'movie' | 'tv') => {
    if (type === mediaType) return;
    animateTransition();
    setMediaType(type);
  };

  const handleFilterChange = (f: FilterType) => {
    if (f === filter) return;
    animateTransition();
    setFilter(f);
  };

  const handleEndReached = useCallback(() => {
    if (currentQuery.hasNextPage && !currentQuery.isFetchingNextPage) {
      console.log('[genre] Loading next page...');
      void currentQuery.fetchNextPage();
    }
  }, [currentQuery]);

  const renderItem = useCallback(({ item }: { item: MovieResult | TVResult }) => (
    <View style={{ width: gridCardWidth, marginBottom: GAP }}>
      <MediaCard
        item={item}
        type={mediaType}
        width={gridCardWidth}
        onPress={() => router.push(`/${mediaType}/${item.id}`)}
      />
    </View>
  ), [gridCardWidth, mediaType, router]);

  const getFilterLabel = (f: FilterType): string => {
    switch (f) {
      case 'popular':
        return t('genre.popular');
      case 'top_rated':
        return t('genre.topRated');
      case 'newest':
        return t('genre.newest');
    }
  };

  const renderFooter = useCallback(() => {
    if (!currentQuery.isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS.red} />
      </View>
    );
  }, [currentQuery.isFetchingNextPage]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.red + '15', COLORS.background]}
        style={styles.headerGlow}
      />

      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={22} color={COLORS.white} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{genreName}</Text>
          {totalResults > 0 && (
            <Text style={styles.resultCount}>
              {totalResults > 20 ? `${totalResults}+` : totalResults} {mediaType === 'movie' ? t('genre.movies') : t('genre.tvShows')}
            </Text>
          )}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.typeTabs}>
        <Pressable
          style={[styles.typeTab, mediaType === 'movie' && styles.typeTabActive]}
          onPress={() => handleMediaTypeChange('movie')}
        >
          <Film size={14} color={mediaType === 'movie' ? COLORS.white : COLORS.gray} />
          <Text style={[styles.typeTabText, mediaType === 'movie' && styles.typeTabTextActive]}>
            {t('genre.movies')}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.typeTab, mediaType === 'tv' && styles.typeTabActive]}
          onPress={() => handleMediaTypeChange('tv')}
        >
          <Film size={14} color={mediaType === 'tv' ? COLORS.white : COLORS.gray} />
          <Text style={[styles.typeTabText, mediaType === 'tv' && styles.typeTabTextActive]}>
            {t('genre.tvShows')}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((f) => {
          const IconComp = FILTER_ICONS[f];
          const isActive = filter === f;
          return (
            <Pressable
              key={f}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => handleFilterChange(f)}
            >
              <IconComp size={12} color={isActive ? COLORS.white : COLORS.gray} />
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {getFilterLabel(f)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Animated.View style={[styles.listWrapper, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <FlashList<MovieResult | TVResult>
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => `${mediaType}-${item.id}`}
          numColumns={columns}
          contentContainerStyle={{ paddingHorizontal: PADDING, paddingBottom: SPACING.lg }}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={renderFooter}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 56,
    paddingBottom: SPACING.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '800' as const,
    letterSpacing: 0.3,
  },
  resultCount: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 2,
  },
  typeTabs: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.sm + 2,
    gap: 6,
  },
  typeTabActive: {
    backgroundColor: COLORS.red,
  },
  typeTabText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    fontWeight: '600' as const,
  },
  typeTabTextActive: {
    color: COLORS.white,
  },
  filters: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: 'rgba(229,9,20,0.2)',
    borderColor: COLORS.red,
  },
  filterText: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500' as const,
  },
  filterTextActive: {
    color: COLORS.white,
    fontWeight: '600' as const,
  },
  listWrapper: {
    flex: 1,
  },
  footerLoader: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
});
