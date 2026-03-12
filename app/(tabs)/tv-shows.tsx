import { useCallback } from 'react';
import { ScrollView, RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants/theme';
import { TV, type TVResult, type MovieResult } from '@/services/tmdb';
import { HeroBanner } from '@/components/HeroBanner';
import { SectionRow } from '@/components/SectionRow';
import { MediaCard } from '@/components/MediaCard';
import { ShimmerCard } from '@/components/ShimmerCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';

export default function TVShowsScreen() {
  const router = useRouter();
  const { cardWidth, columns } = useLayout();
  const { t } = useTranslation();

  const popularTV = useQuery({
    queryKey: ['tv', 'popular'],
    queryFn: () => TV.popular(),
  });

  const topRatedTV = useQuery({
    queryKey: ['tv', 'topRated'],
    queryFn: () => TV.topRated(),
  });

  const airingToday = useQuery({
    queryKey: ['tv', 'airing'],
    queryFn: () => TV.airing(),
  });

  const onTheAir = useQuery({
    queryKey: ['tv', 'onTheAir'],
    queryFn: () => TV.onTheAir(),
  });

  const drama = useQuery({
    queryKey: ['tv', 'genre', 18],
    queryFn: () => TV.byGenre(18),
  });

  const comedy = useQuery({
    queryKey: ['tv', 'genre', 35],
    queryFn: () => TV.byGenre(35),
  });

  const crime = useQuery({
    queryKey: ['tv', 'genre', 80],
    queryFn: () => TV.byGenre(80),
  });

  const onRefresh = useCallback(() => {
    void popularTV.refetch();
    void topRatedTV.refetch();
    void airingToday.refetch();
    void onTheAir.refetch();
    void drama.refetch();
    void comedy.refetch();
    void crime.refetch();
  }, [popularTV, topRatedTV, airingToday, onTheAir, drama, comedy, crime]);

  const isLoading = popularTV.isLoading || topRatedTV.isLoading || airingToday.isLoading;

  const renderMediaCards = (data: { results?: TVResult[] } | undefined) => {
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
  };

  const renderSkeletons = () => {
    return Array.from({ length: columns + 2 }).map((_, i) => (
      <ShimmerCard key={`skeleton-${i}`} width={cardWidth} />
    ));
  };

  const handlePlay = (item: TVResult | MovieResult) => {
    router.push(`/tv/${item.id}`);
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={COLORS.red} />
      }
    >
      {popularTV.data && (
        <HeroBanner
          items={popularTV.data.results.slice(0, 5)}
          type="tv"
          onPlay={handlePlay}
        />
      )}

      <ContinueWatchingRow filterType="tv" />

      <SectionRow title={t('tvShows.popular')}>
        {popularTV.isLoading ? renderSkeletons() : renderMediaCards(popularTV.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.topRated')}>
        {topRatedTV.isLoading ? renderSkeletons() : renderMediaCards(topRatedTV.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.airingToday')}>
        {airingToday.isLoading ? renderSkeletons() : renderMediaCards(airingToday.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.onAir')}>
        {onTheAir.isLoading ? renderSkeletons() : renderMediaCards(onTheAir.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.drama')}>
        {drama.isLoading ? renderSkeletons() : renderMediaCards(drama.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.comedy')}>
        {comedy.isLoading ? renderSkeletons() : renderMediaCards(comedy.data)}
      </SectionRow>

      <SectionRow title={t('tvShows.crime')}>
        {crime.isLoading ? renderSkeletons() : renderMediaCards(crime.data)}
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
