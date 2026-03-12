import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Play, Star, Film } from 'lucide-react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants/theme';
import { TV, img, type TVDetails, type SeasonDetails } from '@/services/tmdb';
import { WatchlistButton } from '@/components/WatchlistButton';
import { ErrorState } from '@/components/ErrorState';
import { MediaCard } from '@/components/MediaCard';
import { useLayout } from '@/hooks/useLayout';
import { getContinueWatchingForItem } from '@/services/storage';
import { useTranslation } from '@/services/i18n';

export default function TVDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { cardWidth } = useLayout();
  const { t } = useTranslation();
  const [selectedSeason, setSelectedSeason] = useState(1);

  const [showFullOverview, setShowFullOverview] = useState(false);
  const [resumeInfo, setResumeInfo] = useState<{ season?: number; episode?: number; percentage?: number } | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const show = useQuery<TVDetails>({
    queryKey: ['tv', id],
    queryFn: () => TV.details(parseInt(id)),
  });

  const season = useQuery<SeasonDetails>({
    queryKey: ['tv', id, 'season', selectedSeason],
    queryFn: () => TV.season(parseInt(id), selectedSeason),
    enabled: !!show.data,
  });

  useEffect(() => {
    void getContinueWatchingForItem('tv', parseInt(id)).then((cw) => {
      if (cw && cw.percentage >= 5 && cw.percentage < 95) {
        setResumeInfo({ season: cw.season, episode: cw.episode, percentage: cw.percentage });
        if (cw.season) setSelectedSeason(cw.season);
        Animated.timing(progressAnim, {
          toValue: cw.percentage,
          duration: 800,
          useNativeDriver: false,
        }).start();
      }
    });
  }, [id, progressAnim]);

  if (show.isError) {
    return <ErrorState message={t('detail.failedShow')} onRetry={show.refetch} />;
  }

  const data = show.data;
  if (!data) return null;

  const backdropUrl = img.backdrop(data.backdrop_path);
  const posterUrl = img.poster(data.poster_path);
  const year = data.first_air_date?.split('-')[0];

  const watchlistItem = {
    id: data.id,
    title: data.name,
    poster_path: data.poster_path,
    vote_average: data.vote_average,
    media_type: 'tv' as const,
    year,
    addedAt: Date.now(),
  };

  const handlePlay = (episodeNum?: number) => {
    const ep = episodeNum || resumeInfo?.episode || 1;
    const seasonNum = selectedSeason;
    const params = new URLSearchParams({
      tmdbId: String(data.id),
      mediaType: 'tv',
      title: data.name,
      season: String(seasonNum),
      episode: String(ep),
    });
    const fullPosterUrl = img.poster(data.poster_path);
    if (fullPosterUrl) params.set('poster', fullPosterUrl);
    if (data.backdrop_path) params.set('backdrop', data.backdrop_path);
    router.push(`/player?${params.toString()}`);
  };

  const seasons = Array.from({ length: data.number_of_seasons || 1 }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.backdropContainer}>
          {backdropUrl ? (
            <Image source={{ uri: backdropUrl }} style={styles.backdrop} />
          ) : (
            <View style={styles.backdropFallback} />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(13,13,13,0.5)', COLORS.background]}
            locations={[0.3, 0.6, 1]}
            style={styles.backdropGradient}
          />
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ChevronLeft size={24} color={COLORS.white} />
          </Pressable>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            {posterUrl ? (
              <Image source={{ uri: posterUrl }} style={styles.poster} />
            ) : (
              <View style={[styles.poster, styles.posterFallback]}>
                <Film size={28} color={COLORS.grayDark} />
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.title}>{data.name}</Text>
              <View style={styles.metaRow}>
                {year ? <Text style={styles.meta}>{year}</Text> : null}
                <Text style={styles.meta}>{data.number_of_seasons} {t('detail.seasons')}</Text>
              </View>
              <View style={styles.ratingRow}>
                <Star size={14} color={COLORS.gold} fill={COLORS.gold} />
                <Text style={styles.rating}>{data.vote_average.toFixed(1)}</Text>
              </View>
              <View style={styles.genres}>
                {data.genres?.slice(0, 3).map((g) => (
                  <View key={g.id} style={styles.genreChip}>
                    <Text style={styles.genreText}>{g.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <Pressable style={styles.playButton} onPress={() => handlePlay()}>
            <Play size={20} color={COLORS.white} fill={COLORS.white} />
            <Text style={styles.playText}>
              {resumeInfo?.episode
                ? `${t('detail.resume')} S${resumeInfo.season}E${resumeInfo.episode} · ${Math.round(resumeInfo.percentage ?? 0)}%`
                : `${t('detail.play')} S1E1`}
            </Text>
          </Pressable>

          {resumeInfo?.percentage ? (
            <View style={styles.resumeProgressTrack}>
              <Animated.View
                style={[
                  styles.resumeProgressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
          ) : null}

          <WatchlistButton item={watchlistItem} variant="outlined" />

          <View style={styles.overviewSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.accentBar} />
              <Text style={styles.sectionTitle}>{t('detail.overview')}</Text>
            </View>
            <Text style={styles.overview} numberOfLines={showFullOverview ? undefined : 3}>
              {data.overview || t('detail.noOverview')}
            </Text>
            {data.overview && data.overview.length > 100 && (
              <Pressable onPress={() => setShowFullOverview(!showFullOverview)}>
                <Text style={styles.readMore}>
                  {showFullOverview ? t('detail.showLess') : t('detail.readMore')}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.seasonSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.accentBar} />
              <Text style={styles.sectionTitle}>{t('detail.episodes')}</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasonChips}>
              {seasons.map((s) => (
                <Pressable
                  key={s}
                  style={[styles.seasonChip, s === selectedSeason && styles.seasonChipActive]}
                  onPress={() => {
                    setSelectedSeason(s);
                  }}
                >
                  <Text style={[styles.seasonChipText, s === selectedSeason && styles.seasonChipTextActive]}>
                    {t('detail.season')} {s}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {season.data?.episodes?.map((episode) => (
            <Pressable
              key={episode.id}
              style={styles.episode}
              onPress={() => handlePlay(episode.episode_number)}
            >
              <View style={styles.episodeThumbWrap}>
                {episode.still_path ? (
                  <Image source={{ uri: img.episode(episode.still_path) || '' }} style={styles.episodeThumb} />
                ) : (
                  <View style={[styles.episodeThumb, styles.episodeThumbFallback]}>
                    <Film size={18} color={COLORS.grayDark} />
                  </View>
                )}
              </View>
              <View style={styles.episodeInfo}>
                <Text style={styles.episodeNumber}>
                  S{selectedSeason} · E{episode.episode_number}
                </Text>
                <Text style={styles.episodeName} numberOfLines={1}>
                  {episode.name}
                </Text>
                <Text style={styles.episodeOverview} numberOfLines={2}>
                  {episode.overview || t('detail.noDescription')}
                </Text>
                {episode.runtime ? (
                  <Text style={styles.episodeDuration}>{episode.runtime}m</Text>
                ) : null}
              </View>
              <Play size={18} color={COLORS.red} />
            </Pressable>
          ))}

          {data.credits?.cast && data.credits.cast.length > 0 && (
            <View style={styles.castSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.accentBar} />
                <Text style={styles.sectionTitle}>{t('detail.cast')}</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {data.credits.cast.slice(0, 10).map((actor) => (
                  <View key={actor.id} style={styles.castItem}>
                    {actor.profile_path ? (
                      <Image source={{ uri: img.cast(actor.profile_path) || '' }} style={styles.castImage} />
                    ) : (
                      <View style={[styles.castImage, styles.castFallback]}>
                        <Film size={18} color={COLORS.grayDark} />
                      </View>
                    )}
                    <Text style={styles.castName} numberOfLines={1}>{actor.name}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {data.similar?.results && data.similar.results.length > 0 && (
            <View style={styles.similarSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.accentBar} />
                <Text style={styles.sectionTitle}>{t('detail.similarShows')}</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {data.similar.results.map((item) => (
                  <MediaCard
                    key={`similar-${item.id}`}
                    item={item}
                    type="tv"
                    width={cardWidth}
                    onPress={() => router.push(`/tv/${item.id}`)}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  backdropContainer: {
    position: 'relative',
    height: 320,
  },
  backdrop: {
    width: '100%',
    height: '100%',
  },
  backdropFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.card,
  },
  backdropGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  backButton: {
    position: 'absolute',
    top: 56,
    left: SPACING.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    padding: SPACING.md,
    marginTop: -80,
  },
  infoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  poster: {
    width: 100,
    height: 150,
    borderRadius: RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  posterFallback: {
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '800' as const,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 2,
  },
  meta: {
    fontSize: FONTS.body,
    color: COLORS.gray,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.xs,
  },
  rating: {
    fontSize: FONTS.body,
    color: COLORS.gold,
    fontWeight: '700' as const,
  },
  genres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  genreChip: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  genreText: {
    fontSize: FONTS.caption,
    color: COLORS.gray,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.red,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginTop: SPACING.lg,
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  playText: {
    fontSize: 15,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  resumeProgressTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    marginTop: 4,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  resumeProgressFill: {
    height: 3,
    backgroundColor: COLORS.red,
    borderRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  accentBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
    backgroundColor: COLORS.red,
  },
  sectionTitle: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  overviewSection: {
    marginTop: SPACING.lg,
  },
  overview: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    lineHeight: 20,
  },
  readMore: {
    fontSize: FONTS.body,
    color: COLORS.red,
    marginTop: SPACING.xs,
    fontWeight: '600' as const,
  },
  seasonSection: {
    marginTop: SPACING.lg,
  },
  seasonChips: {
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  seasonChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  seasonChipActive: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  seasonChipText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    fontWeight: '600' as const,
  },
  seasonChipTextActive: {
    color: COLORS.white,
  },
  episode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  episodeThumbWrap: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  episodeThumb: {
    width: 120,
    height: 70,
    borderRadius: RADIUS.md,
  },
  episodeThumbFallback: {
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  episodeInfo: {
    flex: 1,
  },
  episodeNumber: {
    fontSize: FONTS.caption,
    color: COLORS.red,
    fontWeight: '700' as const,
  },
  episodeName: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '600' as const,
    marginTop: 2,
  },
  episodeOverview: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 2,
    lineHeight: 16,
  },
  episodeDuration: {
    fontSize: FONTS.caption,
    color: COLORS.grayDark,
    marginTop: 3,
  },
  castSection: {
    marginTop: SPACING.lg,
  },
  castItem: {
    alignItems: 'center',
    marginRight: SPACING.md,
    width: 65,
  },
  castImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  castFallback: {
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  castName: {
    fontSize: FONTS.caption,
    color: COLORS.white,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  similarSection: {
    marginTop: SPACING.lg,
  },
  bottomSpacer: {
    height: 40,
  },
});
