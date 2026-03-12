import { useCallback, useState, useRef, useEffect } from 'react';
import { ScrollView, RefreshControl, StyleSheet, View, Text, Pressable, Animated, ActivityIndicator, Dimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Globe } from 'lucide-react-native';
import { COLORS, SPACING } from '@/constants/theme';
import {
  PLATFORM_PROVIDERS,
  platformMovies,
  platformTV,
  platformTrending,
  platformTopRatedMovies,
  platformTopRatedTV,
  platformNewMovies,
  platformNewTV,
} from '@/services/tmdb';
import type { PlatformKey, MovieResult, TVResult } from '@/services/tmdb';
import { addToWatchlist } from '@/services/storage';
import { HeroBanner } from '@/components/HeroBanner';
import { SectionRow } from '@/components/SectionRow';
import { MediaCard } from '@/components/MediaCard';
import { ShimmerCard } from '@/components/ShimmerCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { useLayout } from '@/hooks/useLayout';
import { LinearGradient } from 'expo-linear-gradient';

const PLATFORM_STORAGE_KEY = 'enjoytv_home_platform';
const PLATFORM_KEYS: PlatformKey[] = ['netflix', 'prime', 'max', 'disney', 'apple', 'paramount'];

export default function HomeScreen() {
  const router = useRouter();
  const { cardWidth, columns } = useLayout();
  const [activePlatform, setActivePlatform] = useState<PlatformKey>('netflix');
  const contentFade = useRef(new Animated.Value(1)).current;
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorWidth = useRef(new Animated.Value(0)).current;
  const tabLayouts = useRef<Record<string, { x: number; width: number }>>({});
  const [tabsReady, setTabsReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(PLATFORM_STORAGE_KEY).then((saved) => {
      if (saved && PLATFORM_KEYS.includes(saved as PlatformKey)) {
        setActivePlatform(saved as PlatformKey);
      }
    }).catch(() => {});
  }, []);

  const provider = PLATFORM_PROVIDERS[activePlatform];

  const trendingQ = useQuery({
    queryKey: ['platformTrending', provider.id],
    queryFn: () => platformTrending(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const popularMoviesQ = useQuery({
    queryKey: ['platformMovies', provider.id],
    queryFn: () => platformMovies(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const popularTVQ = useQuery({
    queryKey: ['platformTV', provider.id],
    queryFn: () => platformTV(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const topRatedMoviesQ = useQuery({
    queryKey: ['platformTopRatedMovies', provider.id],
    queryFn: () => platformTopRatedMovies(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const topRatedTVQ = useQuery({
    queryKey: ['platformTopRatedTV', provider.id],
    queryFn: () => platformTopRatedTV(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const newMoviesQ = useQuery({
    queryKey: ['platformNewMovies', provider.id],
    queryFn: () => platformNewMovies(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const newTVQ = useQuery({
    queryKey: ['platformNewTV', provider.id],
    queryFn: () => platformNewTV(provider.id),
    staleTime: 10 * 60 * 1000,
  });

  const isLoading = trendingQ.isLoading || popularMoviesQ.isLoading;
  const isFetching = trendingQ.isFetching && popularMoviesQ.isFetching;

  const onRefresh = useCallback(() => {
    void trendingQ.refetch();
    void popularMoviesQ.refetch();
    void popularTVQ.refetch();
    void topRatedMoviesQ.refetch();
    void topRatedTVQ.refetch();
    void newMoviesQ.refetch();
    void newTVQ.refetch();
  }, [trendingQ, popularMoviesQ, popularTVQ, topRatedMoviesQ, topRatedTVQ, newMoviesQ, newTVQ]);

  const switchPlatform = useCallback((key: PlatformKey) => {
    if (key === activePlatform) return;

    Animated.timing(contentFade, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      setActivePlatform(key);
      void AsyncStorage.setItem(PLATFORM_STORAGE_KEY, key);

      const layout = tabLayouts.current[key];
      if (layout) {
        Animated.parallel([
          Animated.timing(indicatorX, {
            toValue: layout.x,
            duration: 250,
            useNativeDriver: false,
          }),
          Animated.timing(indicatorWidth, {
            toValue: layout.width,
            duration: 250,
            useNativeDriver: false,
          }),
        ]).start();
      }

      Animated.timing(contentFade, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }, [activePlatform, contentFade, indicatorX, indicatorWidth]);

  const handleTabLayout = useCallback((key: string, x: number, width: number) => {
    tabLayouts.current[key] = { x, width };
    const allMeasured = PLATFORM_KEYS.every(k => tabLayouts.current[k]);
    if (allMeasured && !tabsReady) {
      setTabsReady(true);
      const current = tabLayouts.current[activePlatform];
      if (current) {
        indicatorX.setValue(current.x);
        indicatorWidth.setValue(current.width);
      }
    }
  }, [tabsReady, activePlatform, indicatorX, indicatorWidth]);

  useEffect(() => {
    if (tabsReady) {
      const layout = tabLayouts.current[activePlatform];
      if (layout) {
        indicatorX.setValue(layout.x);
        indicatorWidth.setValue(layout.width);
      }
    }
  }, [tabsReady, activePlatform, indicatorX, indicatorWidth]);

  const renderMovieCards = useCallback((data: { results?: MovieResult[] } | undefined) => {
    if (!data?.results) return null;
    return data.results.map((item) => (
      <MediaCard
        key={`movie-${item.id}`}
        item={item}
        type="movie"
        width={cardWidth}
        onPress={() => router.push(`/movie/${item.id}`)}
      />
    ));
  }, [cardWidth, router]);

  const renderTVCards = useCallback((data: { results?: TVResult[] } | undefined) => {
    if (!data?.results) return null;
    return data.results.map((item) => (
      <MediaCard
        key={`tv-${item.id}`}
        item={item}
        type="tv"
        width={cardWidth}
        onPress={() => router.push(`/tv/${item.id}`)}
      />
    ));
  }, [cardWidth, router]);

  const renderSkeletons = () => {
    return Array.from({ length: columns + 2 }).map((_, i) => (
      <ShimmerCard key={`skeleton-${i}`} width={cardWidth} />
    ));
  };

  const handlePlay = (item: MovieResult | TVResult) => {
    const isMovie = 'title' in item;
    router.push(`/${isMovie ? 'movie' : 'tv'}/${item.id}`);
  };

  const handleAddWatchlist = (item: MovieResult | TVResult) => {
    const isMovie = 'title' in item;
    void addToWatchlist({
      id: item.id,
      title: isMovie ? (item as MovieResult).title : (item as TVResult).name,
      poster_path: item.poster_path,
      vote_average: item.vote_average,
      media_type: isMovie ? 'movie' : 'tv',
      addedAt: Date.now(),
    });
  };

  const platformName = provider.name;

  const hasNoContent =
    !trendingQ.isLoading && !popularMoviesQ.isLoading && !popularTVQ.isLoading &&
    (trendingQ.data?.results?.length ?? 0) === 0 &&
    (popularMoviesQ.data?.results?.length ?? 0) === 0 &&
    (popularTVQ.data?.results?.length ?? 0) === 0;

  const renderPlatformSections = () => {
    if (isLoading || isFetching) {
      return (
        <>
          <ContinueWatchingRow filterType="all" />
          <SectionRow title={`Trending on ${platformName}`}>
            {renderSkeletons()}
          </SectionRow>
          <SectionRow title={`Popular Movies on ${platformName}`}>
            {renderSkeletons()}
          </SectionRow>
          <SectionRow title={`Popular Shows on ${platformName}`}>
            {renderSkeletons()}
          </SectionRow>
          <SectionRow title={`Top Rated on ${platformName}`}>
            {renderSkeletons()}
          </SectionRow>
        </>
      );
    }

    if (hasNoContent) {
      return (
        <>
          <ContinueWatchingRow filterType="all" />
          <View style={styles.emptyContainer}>
            <Globe size={40} color={COLORS.border} />
            <Text style={styles.emptyTitle}>Content not available in your region</Text>
            <Text style={styles.emptySubtitle}>Try another platform</Text>
          </View>
        </>
      );
    }

    return (
      <>
        <ContinueWatchingRow filterType="all" />

        {(trendingQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`Trending on ${platformName}`}>
            {trendingQ.isLoading ? renderSkeletons() : renderMovieCards(trendingQ.data)}
          </SectionRow>
        )}

        {(popularMoviesQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`Popular on ${platformName}`}>
            {popularMoviesQ.isLoading ? renderSkeletons() : renderMovieCards(popularMoviesQ.data)}
          </SectionRow>
        )}

        {(topRatedMoviesQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`Top Rated on ${platformName}`}>
            {topRatedMoviesQ.isLoading ? renderSkeletons() : renderMovieCards(topRatedMoviesQ.data)}
          </SectionRow>
        )}

        {(popularTVQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`${platformName} Shows`}>
            {popularTVQ.isLoading ? renderSkeletons() : renderTVCards(popularTVQ.data)}
          </SectionRow>
        )}

        {(topRatedTVQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`Top Rated Shows on ${platformName}`}>
            {topRatedTVQ.isLoading ? renderSkeletons() : renderTVCards(topRatedTVQ.data)}
          </SectionRow>
        )}

        {(newMoviesQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`New on ${platformName}`}>
            {newMoviesQ.isLoading ? renderSkeletons() : renderMovieCards(newMoviesQ.data)}
          </SectionRow>
        )}

        {(newTVQ.data?.results?.length ?? 0) > 0 && (
          <SectionRow title={`New Shows on ${platformName}`}>
            {newTVQ.isLoading ? renderSkeletons() : renderTVCards(newTVQ.data)}
          </SectionRow>
        )}
      </>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={onRefresh} tintColor={COLORS.red} />
        }
      >
        {trendingQ.data && !trendingQ.isFetching ? (
          <HeroBanner
            items={trendingQ.data.results.slice(0, 5)}
            type="movie"
            onPlay={handlePlay}
            onAddWatchlist={handleAddWatchlist}
          />
        ) : (
          <View style={styles.heroPH}>
            <ActivityIndicator size="large" color={COLORS.red} />
          </View>
        )}

        <Animated.View style={[styles.sectionsWrap, { opacity: contentFade }]}>
          {renderPlatformSections()}
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.headerOverlay} pointerEvents="box-none">
        <LinearGradient
          colors={['rgba(13,13,13,0.95)', 'rgba(13,13,13,0.7)', 'transparent']}
          locations={[0, 0.6, 1]}
          style={styles.headerGradient}
          pointerEvents="none"
        />
        <View style={styles.headerContent}>
          <View style={styles.logoRow}>
            <View style={styles.logoBar} />
            <Text style={styles.logoText}>ENJOYTV</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
            style={styles.tabsContainer}
          >
            <View style={styles.tabsInner}>
              {PLATFORM_KEYS.map((key) => {
                const p = PLATFORM_PROVIDERS[key];
                const isActive = activePlatform === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => switchPlatform(key)}
                    onLayout={(e) => {
                      const { x, width } = e.nativeEvent.layout;
                      handleTabLayout(key, x, width);
                    }}
                    hitSlop={8}
                    style={styles.tabPressable}
                  >
                    <View style={styles.tabInner}>
                      <View style={[styles.platformDot, { backgroundColor: p.color }]} />
                      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                        {p.name}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
              {tabsReady && (
                <Animated.View
                  style={[
                    styles.tabIndicator,
                    {
                      left: indicatorX,
                      width: indicatorWidth,
                      backgroundColor: COLORS.red,
                    },
                  ]}
                />
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  sectionsWrap: {
    paddingTop: 0,
  },
  bottomSpacer: {
    height: 90,
  },
  heroPH: {
    height: SCREEN_HEIGHT * 0.55,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: 52,
    paddingBottom: 12,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 16,
  },
  logoBar: {
    width: 3,
    height: 20,
    borderRadius: 2,
    backgroundColor: COLORS.red,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: COLORS.white,
    letterSpacing: 1.5,
  },
  tabsContainer: {
    flex: 1,
  },
  tabsScroll: {
    paddingRight: 16,
  },
  tabsInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    position: 'relative',
  },
  tabPressable: {
    paddingBottom: 6,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  platformDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.gray,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    borderRadius: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.gray,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.grayDark,
  },
});
