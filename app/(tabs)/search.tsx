import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Search as SearchIcon,
  X,
  Flame,
  Star,
  Film,
  Sparkles,
  SearchX,
} from 'lucide-react-native';
import { COLORS, SPACING, RADIUS } from '@/constants/theme';
import { searchAll, Movies, img, type SearchResult, type MovieResult } from '@/services/tmdb';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';

const MOVIE_GENRES = [
  { id: 28, name: 'Action', emoji: '💥' },
  { id: 12, name: 'Adventure', emoji: '🗺️' },
  { id: 16, name: 'Animation', emoji: '✨' },
  { id: 35, name: 'Comedy', emoji: '😂' },
  { id: 80, name: 'Crime', emoji: '🔪' },
  { id: 99, name: 'Documentary', emoji: '🎥' },
  { id: 18, name: 'Drama', emoji: '🎭' },
  { id: 10751, name: 'Family', emoji: '👨‍👩‍👧' },
  { id: 14, name: 'Fantasy', emoji: '🧙' },
  { id: 27, name: 'Horror', emoji: '👻' },
  { id: 9648, name: 'Mystery', emoji: '🕵️' },
  { id: 10749, name: 'Romance', emoji: '💕' },
  { id: 878, name: 'Sci-Fi', emoji: '🚀' },
  { id: 53, name: 'Thriller', emoji: '😱' },
];

const TRENDING_SEARCHES = [
  'Stranger Things',
  'The Batman',
  'One Piece',
  'Oppenheimer',
  'Wednesday',
  'Dune',
  'Squid Game',
  'Breaking Bad',
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function SkeletonRow({ index }: { index: number }) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 800, useNativeDriver: false, delay: index * 100 }),
        Animated.timing(shimmer, { toValue: 0, duration: 800, useNativeDriver: false }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [shimmer, index]);

  const bg = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1A1A1A', '#2A2A2A'],
  });

  return (
    <View style={skeletonStyles.row}>
      <Animated.View style={[skeletonStyles.poster, { backgroundColor: bg }]} />
      <View style={skeletonStyles.info}>
        <Animated.View style={[skeletonStyles.titleBar, { backgroundColor: bg }]} />
        <Animated.View style={[skeletonStyles.badgeBar, { backgroundColor: bg }]} />
        <Animated.View style={[skeletonStyles.metaBar, { backgroundColor: bg }]} />
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  poster: {
    width: 60,
    height: 90,
    borderRadius: RADIUS.md,
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
    gap: 8,
  },
  titleBar: {
    height: 14,
    width: '70%',
    borderRadius: 4,
  },
  badgeBar: {
    height: 20,
    width: 60,
    borderRadius: 4,
  },
  metaBar: {
    height: 12,
    width: '40%',
    borderRadius: 4,
  },
});

function AnimatedResultRow({
  item,
  index,
  onPress,
  t,
}: {
  item: SearchResult;
  index: number;
  onPress: () => void;
  t: (key: string) => string;
}) {
  const slideAnim = useRef(new Animated.Value(30)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const delay = index * 50;
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, opacityAnim, index]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const title = item.media_type === 'movie' ? item.title : item.name;
  const date = item.media_type === 'movie' ? item.release_date : item.first_air_date;
  const year = date ? new Date(date).getFullYear() : '';
  const posterUrl = img.poster(item.poster_path);
  const isAnime = item.media_type === 'tv' && (item as SearchResult & { genre_ids?: number[] }).genre_ids?.includes(16);

  const badgeColor = item.media_type === 'movie' ? COLORS.red : isAnime ? COLORS.purple : COLORS.blue;
  const badgeLabel = item.media_type === 'movie'
    ? t('search.movie')
    : isAnime
      ? 'Anime'
      : t('search.tvSeries');

  return (
    <Animated.View
      style={{
        transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        opacity: opacityAnim,
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={resultStyles.card}
        testID="search-result-item"
      >
        {!imgError && posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={resultStyles.poster}
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={[resultStyles.poster, resultStyles.posterFallback]}>
            <Film size={20} color={COLORS.grayDark} />
          </View>
        )}
        <View style={resultStyles.info}>
          <Text style={resultStyles.title} numberOfLines={1}>{title}</Text>
          <View style={[resultStyles.badge, { backgroundColor: badgeColor }]}>
            <Text style={resultStyles.badgeText}>{badgeLabel}</Text>
          </View>
          <View style={resultStyles.meta}>
            {year ? <Text style={resultStyles.metaText}>{year}</Text> : null}
            {item.vote_average && item.vote_average > 0 ? (
              <View style={resultStyles.ratingRow}>
                <Star size={10} color={COLORS.gold} fill={COLORS.gold} />
                <Text style={resultStyles.ratingText}>{item.vote_average.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const resultStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: SPACING.sm,
  },
  poster: {
    width: 60,
    height: 90,
    borderRadius: RADIUS.md,
  },
  posterFallback: {
    backgroundColor: '#242424',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  title: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: '600' as const,
    marginBottom: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.gold,
    fontWeight: '600' as const,
  },
});

function GridCard({
  item,
  width,
  onPress,
}: {
  item: MovieResult;
  width: number;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [imgError, setImgError] = useState(false);
  const height = width * 1.5;
  const posterUrl = img.poster(item.poster_path);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[gridStyles.card, { width, height }]}
        testID="grid-card"
      >
        {!imgError && posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={gridStyles.image}
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={gridStyles.fallback}>
            <Film size={22} color={COLORS.grayDark} />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(13,13,13,0.95)']}
          style={gridStyles.gradient}
        />
        <View style={gridStyles.cardInfo}>
          <Text style={gridStyles.cardTitle} numberOfLines={1}>{item.title}</Text>
          {item.vote_average > 0 && (
            <View style={gridStyles.cardRating}>
              <Star size={9} color={COLORS.gold} fill={COLORS.gold} />
              <Text style={gridStyles.cardRatingText}>{item.vote_average.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const gridStyles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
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
  cardTitle: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600' as const,
    marginBottom: 3,
  },
  cardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  cardRatingText: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '600' as const,
  },
});

function TrendingPosterCard({
  item,
  onPress,
}: {
  item: MovieResult;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [imgError, setImgError] = useState(false);
  const posterUrl = img.poster(item.poster_path);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={trendingPosterStyles.card}
      >
        {!imgError && posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={trendingPosterStyles.image}
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={trendingPosterStyles.fallback}>
            <Film size={22} color={COLORS.grayDark} />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(13,13,13,0.95)']}
          style={trendingPosterStyles.gradient}
        />
        <View style={trendingPosterStyles.trendBadge}>
          <Flame size={10} color={COLORS.white} />
          <Text style={trendingPosterStyles.trendBadgeText}>Trending</Text>
        </View>
        <View style={trendingPosterStyles.info}>
          <Text style={trendingPosterStyles.title} numberOfLines={1}>{item.title}</Text>
          {item.vote_average > 0 && (
            <View style={trendingPosterStyles.rating}>
              <Star size={9} color={COLORS.gold} fill={COLORS.gold} />
              <Text style={trendingPosterStyles.ratingText}>{item.vote_average.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const trendingPosterStyles = StyleSheet.create({
  card: {
    width: 140,
    height: 210,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
    marginRight: SPACING.sm,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  trendBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.red,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trendBadgeText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  info: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  title: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600' as const,
    marginBottom: 3,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '600' as const,
  },
});

export default function SearchScreen() {
  const [query, setQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<number>(28);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const router = useRouter();
  const { columns } = useLayout();
  const { t } = useTranslation();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);
  const focusAnim = useRef(new Animated.Value(0)).current;
  const clearAnim = useRef(new Animated.Value(0)).current;
  const genreGridAnim = useRef(new Animated.Value(1)).current;
  const genreGridOpacity = useRef(new Animated.Value(1)).current;
  const scrollRef = useRef<ScrollView>(null);

  const searchResults = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchAll(debouncedQuery),
    enabled: debouncedQuery.length > 1,
  });

  const trendingMovies = useQuery({
    queryKey: ['movies', 'trending'],
    queryFn: () => Movies.trending(),
  });

  const genreMovies = useQuery({
    queryKey: ['movies', 'byGenre', selectedGenre],
    queryFn: () => Movies.byGenre(selectedGenre),
    enabled: selectedGenre > 0,
  });

  useEffect(() => {
    Animated.timing(focusAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, focusAnim]);

  useEffect(() => {
    Animated.timing(clearAnim, {
      toValue: query.length > 0 ? 1 : 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [query, clearAnim]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(text.trim()), 500);
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
    inputRef.current?.focus();
  }, []);

  const handleGenrePress = useCallback((genreId: number) => {
    if (genreId === selectedGenre) return;
    Animated.parallel([
      Animated.timing(genreGridOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(genreGridAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setSelectedGenre(genreId);
      Animated.parallel([
        Animated.timing(genreGridOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(genreGridAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]).start();
    });
  }, [selectedGenre, genreGridOpacity, genreGridAnim]);

  const handleTrendingSearch = useCallback((term: string) => {
    setQuery(term);
    setDebouncedQuery(term);
    setIsFocused(false);
    inputRef.current?.blur();
  }, []);

  const filteredResults = useMemo(() =>
    searchResults.data?.results?.filter(
      (item): item is SearchResult => item.media_type === 'movie' || item.media_type === 'tv'
    ) ?? [],
    [searchResults.data]
  );

  const searchBarBorder = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#2A2A2A', '#E50914'],
  });

  const searchBarShadowOpacity = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.3],
  });

  const hasResults = debouncedQuery.length > 1;
  const isSearching = searchResults.isLoading;
  const noResults = hasResults && !isSearching && filteredResults.length === 0;

  const gridGap = SPACING.sm;
  const gridPadding = SPACING.md;
  const cardWidth = (SCREEN_WIDTH - gridPadding * 2 - gridGap * (columns - 1)) / columns;

  const gridRows = useMemo(() => {
    const items = genreMovies.data?.results?.slice(0, 18) ?? [];
    const rows: MovieResult[][] = [];
    for (let i = 0; i < items.length; i += columns) {
      rows.push(items.slice(i, i + columns));
    }
    return rows;
  }, [genreMovies.data?.results, columns]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBarContainer}>
        {Platform.OS === 'web' ? (
          <View style={styles.searchBarBlur}>
            <LinearGradient
              colors={['#0D0D0D', 'rgba(13,13,13,0.95)']}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View
              style={[
                styles.searchBar,
                {
                  borderColor: searchBarBorder,
                  shadowColor: '#E50914',
                  shadowOpacity: searchBarShadowOpacity,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 4 },
                },
              ]}
            >
              <SearchIcon size={18} color={isFocused ? '#E50914' : '#A0A0A0'} />
              <TextInput
                ref={inputRef}
                style={styles.searchInput}
                placeholder={t('search.placeholder')}
                placeholderTextColor="#555555"
                value={query}
                onChangeText={handleSearch}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                returnKeyType="search"
                testID="search-input"
              />
              <Animated.View style={{ opacity: clearAnim }}>
                {query.length > 0 && (
                  <Pressable onPress={handleClear} style={styles.clearButton} hitSlop={8}>
                    <X size={14} color={COLORS.white} />
                  </Pressable>
                )}
              </Animated.View>
            </Animated.View>
          </View>
        ) : (
          <BlurView intensity={60} tint="dark" style={styles.searchBarBlur}>
            <LinearGradient
              colors={['rgba(13,13,13,0.85)', 'rgba(13,13,13,0.6)']}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View
              style={[
                styles.searchBar,
                {
                  borderColor: searchBarBorder,
                  shadowColor: '#E50914',
                  shadowOpacity: searchBarShadowOpacity,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 4 },
                },
              ]}
            >
              <SearchIcon size={18} color={isFocused ? '#E50914' : '#A0A0A0'} />
              <TextInput
                ref={inputRef}
                style={styles.searchInput}
                placeholder={t('search.placeholder')}
                placeholderTextColor="#555555"
                value={query}
                onChangeText={handleSearch}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                returnKeyType="search"
                testID="search-input"
              />
              <Animated.View style={{ opacity: clearAnim }}>
                {query.length > 0 && (
                  <Pressable onPress={handleClear} style={styles.clearButton} hitSlop={8}>
                    <X size={14} color={COLORS.white} />
                  </Pressable>
                )}
              </Animated.View>
            </Animated.View>
          </BlurView>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContainer}
      >
        {hasResults && isSearching && (
          <View style={styles.resultsSection}>
            <SkeletonRow index={0} />
            <SkeletonRow index={1} />
            <SkeletonRow index={2} />
          </View>
        )}

        {hasResults && !isSearching && filteredResults.length > 0 && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsCount}>
              {filteredResults.length} {t('search.resultsFound')}
            </Text>
            {filteredResults.map((item, index) => (
              <AnimatedResultRow
                key={`${item.media_type}-${item.id}`}
                item={item}
                index={index}
                t={t}
                onPress={() => {
                  if (item.media_type === 'movie') {
                    router.push(`/movie/${item.id}`);
                  } else {
                    router.push(`/tv/${item.id}`);
                  }
                }}
              />
            ))}
          </View>
        )}

        {noResults && (
          <View style={styles.noResultsContainer}>
            <View style={styles.noResultsIconWrap}>
              <SearchX size={48} color="#2A2A2A" />
            </View>
            <Text style={styles.noResultsTitle}>{t('search.noResults')}</Text>
            <Text style={styles.noResultsSubtitle}>
              {t('search.noResultsFor')} &quot;{debouncedQuery}&quot;
            </Text>
            <Pressable
              style={styles.browseGenresBtn}
              onPress={() => {
                setQuery('');
                setDebouncedQuery('');
              }}
            >
              <Text style={styles.browseGenresBtnText}>{t('search.browseGenres')}</Text>
            </Pressable>
          </View>
        )}

        {!hasResults && (
          <>
            <View style={styles.trendingChipsSection}>
              <View style={styles.sectionHeader}>
                <Flame size={15} color="#E50914" />
                <Text style={styles.sectionLabel}>{t('search.trendingSearches')}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.trendingChipsList}
              >
                {TRENDING_SEARCHES.map((term) => (
                  <Pressable
                    key={term}
                    style={styles.trendingChip}
                    onPress={() => handleTrendingSearch(term)}
                  >
                    <Flame size={11} color="#A0A0A0" />
                    <Text style={styles.trendingChipText}>{term}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.trendingNowSection}>
              <View style={styles.sectionHeader}>
                <Sparkles size={15} color="#E50914" />
                <Text style={styles.sectionLabel}>{t('home.trending')}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.trendingPosterList}
              >
                {trendingMovies.data?.results?.slice(0, 10).map((movie) => (
                  <TrendingPosterCard
                    key={movie.id}
                    item={movie}
                    onPress={() => router.push(`/movie/${movie.id}`)}
                  />
                ))}
              </ScrollView>
            </View>

            <View style={styles.genreSection}>
              <View style={styles.sectionHeader}>
                <Film size={15} color="#E50914" />
                <Text style={styles.sectionLabel}>{t('search.genres')}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.genreChipsList}
              >
                {MOVIE_GENRES.map((genre) => {
                  const isActive = selectedGenre === genre.id;
                  return (
                    <Pressable
                      key={genre.id}
                      onPress={() => handleGenrePress(genre.id)}
                      style={[
                        styles.genreChip,
                        isActive && styles.genreChipActive,
                      ]}
                      testID="genre-chip"
                    >
                      <Text style={styles.genreEmoji}>{genre.emoji}</Text>
                      <Text
                        style={[
                          styles.genreChipText,
                          isActive && styles.genreChipTextActive,
                        ]}
                      >
                        {genre.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <Animated.View
              style={[
                styles.genreGrid,
                {
                  opacity: genreGridOpacity,
                  transform: [{ scale: genreGridAnim }],
                },
              ]}
            >
              {genreMovies.isLoading ? (
                <View style={styles.genreGridLoading}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.genreGridShimmer,
                        { width: cardWidth, height: cardWidth * 1.5 },
                      ]}
                    />
                  ))}
                </View>
              ) : (
                gridRows.map((row, rowIdx) => (
                  <View key={rowIdx} style={styles.genreGridRow}>
                    {row.map((movie) => (
                      <GridCard
                        key={movie.id}
                        item={movie}
                        width={cardWidth}
                        onPress={() => router.push(`/movie/${movie.id}`)}
                      />
                    ))}
                  </View>
                ))
              )}
            </Animated.View>

            <View style={{ height: 120 }} />
          </>
        )}

        {hasResults && <View style={{ height: 120 }} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  searchBarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  searchBarBlur: {
    paddingTop: Platform.OS === 'web' ? 50 : 56,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    overflow: 'hidden',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#242424',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    height: 46,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    marginLeft: 10,
    paddingVertical: 0,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    paddingTop: Platform.OS === 'web' ? 110 : 116,
  },
  resultsSection: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
  },
  resultsCount: {
    fontSize: 11,
    color: '#555555',
    marginBottom: SPACING.md,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  },
  noResultsContainer: {
    paddingVertical: 80,
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  noResultsIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  noResultsTitle: {
    fontSize: 17,
    color: COLORS.white,
    fontWeight: '700' as const,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  noResultsSubtitle: {
    fontSize: 13,
    color: '#A0A0A0',
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  browseGenresBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    borderColor: '#E50914',
  },
  browseGenresBtnText: {
    fontSize: 13,
    color: '#E50914',
    fontWeight: '700' as const,
  },
  trendingChipsSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    fontSize: 15,
    color: COLORS.white,
    fontWeight: '700' as const,
    letterSpacing: 0.2,
  },
  trendingChipsList: {
    gap: SPACING.sm,
  },
  trendingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    gap: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  trendingChipText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '500' as const,
  },
  trendingNowSection: {
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  trendingPosterList: {
    paddingRight: SPACING.md,
  },
  genreSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  genreChipsList: {
    gap: SPACING.sm,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#242424',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  genreChipActive: {
    backgroundColor: '#E50914',
  },
  genreEmoji: {
    fontSize: 13,
  },
  genreChipText: {
    fontSize: 13,
    color: '#A0A0A0',
    fontWeight: '600' as const,
  },
  genreChipTextActive: {
    color: COLORS.white,
  },
  genreGrid: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  genreGridRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  genreGridLoading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  genreGridShimmer: {
    backgroundColor: '#1A1A1A',
    borderRadius: RADIUS.lg,
  },
});
