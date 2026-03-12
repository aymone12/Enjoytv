import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Heart, Trash2 } from 'lucide-react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants/theme';
import { getWatchlist, removeFromWatchlist, type WatchlistItem } from '@/services/storage';
import { MediaCard } from '@/components/MediaCard';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';

type TabType = 'movies' | 'tv';

export default function WatchlistScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('movies');
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const { cardWidth, columns } = useLayout();
  const { t } = useTranslation();
  const router = useRouter();

  const loadWatchlist = useCallback(async () => {
    const list = await getWatchlist();
    setWatchlist(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadWatchlist();
    }, [loadWatchlist])
  );

  const handleRemove = async (id: number, mediaType: 'movie' | 'tv') => {
    await removeFromWatchlist(id, mediaType);
    void loadWatchlist();
  };

  const filteredList = watchlist.filter((item) =>
    activeTab === 'movies' ? item.media_type === 'movie' : item.media_type === 'tv'
  );

  const renderItem = ({ item }: { item: WatchlistItem }) => (
    <View style={styles.cardWrapper}>
      <MediaCard
        item={{
          id: item.id,
          title: item.title,
          name: item.title,
          poster_path: item.poster_path,
          backdrop_path: null,
          vote_average: item.vote_average,
          vote_count: 0,
        }}
        type={item.media_type}
        width={cardWidth}
        onPress={() => router.push(`/${item.media_type}/${item.id}`)}
      />
      <Pressable
        style={styles.removeButton}
        onPress={() => void handleRemove(item.id, item.media_type)}
        hitSlop={8}
      >
        <Trash2 size={12} color={COLORS.white} />
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>{t('watchlist.title')}</Text>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, activeTab === 'movies' && styles.tabActive]}
          onPress={() => setActiveTab('movies')}
        >
          <Text style={[styles.tabText, activeTab === 'movies' && styles.tabTextActive]}>
            {t('watchlist.movies')}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'tv' && styles.tabActive]}
          onPress={() => setActiveTab('tv')}
        >
          <Text style={[styles.tabText, activeTab === 'tv' && styles.tabTextActive]}>
            {t('watchlist.tvShows')}
          </Text>
        </Pressable>
      </View>

      {filteredList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconWrap}>
            <Heart size={40} color={COLORS.border} />
          </View>
          <Text style={styles.emptyTitle}>{t('watchlist.emptyTitle')}</Text>
          <Text style={styles.emptySubtitle}>
            {activeTab === 'movies' ? t('watchlist.emptyMovies') : t('watchlist.emptyTV')}
          </Text>
          <Pressable style={styles.browseButton} onPress={() => router.push('/')}>
            <Text style={styles.browseButtonText}>Browse Content</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredList}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.media_type}-${item.id}`}
          numColumns={columns}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 60,
  },
  pageTitle: {
    fontSize: FONTS.pageTitle,
    color: COLORS.white,
    fontWeight: '800' as const,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  tabText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    fontWeight: '600' as const,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  cardWrapper: {
    position: 'relative',
    margin: 4,
  },
  removeButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(229,9,20,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '700' as const,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  browseButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.red,
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  browseButtonText: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
});
