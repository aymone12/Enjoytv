import { useCallback } from 'react';
import { ScrollView, RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants/theme';
import { Anime, type TVResult, type MovieResult } from '@/services/tmdb';
import { HeroBanner } from '@/components/HeroBanner';
import { SectionRow } from '@/components/SectionRow';
import { MediaCard } from '@/components/MediaCard';
import { ShimmerCard } from '@/components/ShimmerCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';

export default function AnimeScreen() {
  const router = useRouter();
  const { cardWidth, columns } = useLayout();
  const { t } = useTranslation();

  const popularAnime = useQuery({
    queryKey: ['anime', 'popular'],
    queryFn: () => Anime.popular(),
  });

  const topRatedAnime = useQuery({
    queryKey: ['anime', 'topRated'],
    queryFn: () => Anime.topRated(),
  });

  const animeMovies = useQuery({
    queryKey: ['anime', 'movies'],
    queryFn: () => Anime.movies(),
  });

  const onRefresh = useCallback(() => {
    void popularAnime.refetch();
    void topRatedAnime.refetch();
    void animeMovies.refetch();
  }, [popularAnime, topRatedAnime, animeMovies]);

  const isLoading = popularAnime.isLoading || topRatedAnime.isLoading || animeMovies.isLoading;

  const renderTVCards = (data: { results?: TVResult[] } | undefined) => {
    if (!data?.results) return null;
    return data.results.map((item) => (
      <MediaCard
        key={`anime-tv-${item.id}`}
        item={item}
        type="tv"
        width={cardWidth}
        onPress={() => router.push(`/tv/${item.id}`)}
      />
    ));
  };

  const renderMovieCards = (data: { results?: MovieResult[] } | undefined) => {
    if (!data?.results) return null;
    return data.results.map((item) => (
      <MediaCard
        key={`anime-movie-${item.id}`}
        item={item}
        type="movie"
        width={cardWidth}
        onPress={() => router.push(`/movie/${item.id}`)}
      />
    ));
  };

  const renderSkeletons = () => {
    return Array.from({ length: columns + 2 }).map((_, i) => (
      <ShimmerCard key={`skeleton-${i}`} width={cardWidth} />
    ));
  };

  const handlePlay = (item: TVResult | MovieResult) => {
    const isMovie = 'title' in item;
    router.push(`/${isMovie ? 'movie' : 'tv'}/${item.id}`);
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={COLORS.purple} />
      }
    >
      {popularAnime.data && (
        <HeroBanner
          items={popularAnime.data.results.slice(0, 5)}
          type="tv"
          onPlay={handlePlay}
          accentColor={COLORS.purple}
        />
      )}

      <ContinueWatchingRow filterType="tv" accentColor={COLORS.purple} />

      <SectionRow title={t('anime.popular')} accentColor={COLORS.purple}>
        {popularAnime.isLoading ? renderSkeletons() : renderTVCards(popularAnime.data)}
      </SectionRow>

      <SectionRow title={t('anime.topRated')} accentColor={COLORS.purple}>
        {topRatedAnime.isLoading ? renderSkeletons() : renderTVCards(topRatedAnime.data)}
      </SectionRow>

      <SectionRow title={t('anime.movies')} accentColor={COLORS.purple}>
        {animeMovies.isLoading ? renderSkeletons() : renderMovieCards(animeMovies.data)}
      </SectionRow>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  bottomSpacer: {
    height: 100,
  },
});
