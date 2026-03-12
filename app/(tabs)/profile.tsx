import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  User, Clock, ChevronRight, Globe, Settings, Tv,
  Film, Info, ToggleLeft, ToggleRight,
} from 'lucide-react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants/theme';
import {
  getHistory, getSettings, saveSettings, getWatchlist,
  getContinueWatching, type AppSettings, type HistoryItem, type ContinueWatchingItem,
} from '@/services/storage';
import { MediaCard } from '@/components/MediaCard';
import { useLayout } from '@/hooks/useLayout';
import { useTranslation } from '@/services/i18n';
import { LanguagePicker } from '@/components/LanguagePicker';

export default function ProfileScreen() {
  const router = useRouter();
  const { cardWidth } = useLayout();
  const { t, currentLanguage } = useTranslation();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [continueItems, setContinueItems] = useState<ContinueWatchingItem[]>([]);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [settings, setSettings] = useState<AppSettings>({
    defaultServer: 0,
    quality: 'auto',
    autoplay: true,
  });
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  const loadData = useCallback(async () => {
    const [historyData, settingsData, watchlist, cwItems] = await Promise.all([
      getHistory(),
      getSettings(),
      getWatchlist(),
      getContinueWatching(),
    ]);
    setHistory(historyData);
    setSettings(settingsData);
    setWatchlistCount(watchlist.length);
    setContinueItems(cwItems.slice(0, 3));
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const toggleAutoplay = async () => {
    const newSettings = { ...settings, autoplay: !settings.autoplay };
    await saveSettings(newSettings);
    setSettings(newSettings);
  };

  const hoursWatched = Math.round(history.length * 1.5);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
        <View style={styles.appNameRow}>
          <Text style={styles.appNameEnjoy}>Enjoy</Text>
          <Text style={styles.appNameTV}>TV</Text>
        </View>
        <Text style={styles.memberSince}>{t('profile.guestUser')} · Member since 2024</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Film size={18} color={COLORS.red} />
            <Text style={styles.statNumber}>{history.length}</Text>
            <Text style={styles.statLabel}>{t('profile.watched')}</Text>
          </View>
          <View style={styles.statCard}>
            <Tv size={18} color={COLORS.blue} />
            <Text style={styles.statNumber}>{watchlistCount}</Text>
            <Text style={styles.statLabel}>{t('profile.watchlistLabel')}</Text>
          </View>
          <View style={styles.statCard}>
            <Clock size={18} color={COLORS.gold} />
            <Text style={styles.statNumber}>{hoursWatched}</Text>
            <Text style={styles.statLabel}>Hours</Text>
          </View>
        </View>
      </View>

      {continueItems.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.accentBar} />
            <Text style={styles.sectionTitle}>{t('profile.continueWatching')}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cwScrollContent}>
            {continueItems.map((item) => (
              <View key={`cw-${item.media_type}-${item.id}`} style={styles.cwCard}>
                <MediaCard
                  item={{
                    id: item.id,
                    title: item.title,
                    name: item.title,
                    poster_path: item.poster_path,
                    backdrop_path: null,
                    vote_average: 0,
                    vote_count: 0,
                  }}
                  type={item.media_type}
                  width={cardWidth}
                  onPress={() => router.push(`/${item.media_type}/${item.id}`)}
                  progress={item.percentage}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.settingsSection}>
        <View style={styles.sectionHeader}>
          <View style={styles.accentBar} />
          <Text style={styles.sectionTitle}>{t('profile.settings')}</Text>
        </View>

        <View style={styles.settingsCard}>
          <Pressable style={styles.settingRow} onPress={() => setShowLanguagePicker(true)}>
            <View style={styles.settingIconWrap}>
              <Globe size={18} color={COLORS.white} />
            </View>
            <Text style={styles.settingText}>{t('profile.language')}</Text>
            <View style={styles.settingRight}>
              <Text style={styles.languageFlag}>{currentLanguage.flag}</Text>
              <Text style={styles.languageLabel}>{currentLanguage.nativeName}</Text>
              <ChevronRight size={16} color={COLORS.grayDark} />
            </View>
          </Pressable>

          <Pressable style={styles.settingRow} onPress={toggleAutoplay}>
            <View style={styles.settingIconWrap}>
              <Settings size={18} color={COLORS.white} />
            </View>
            <Text style={styles.settingText}>{t('profile.autoplay')}</Text>
            <View style={styles.settingRight}>
              {settings.autoplay ? (
                <ToggleRight size={28} color={COLORS.red} />
              ) : (
                <ToggleLeft size={28} color={COLORS.grayDark} />
              )}
            </View>
          </Pressable>

          <Pressable style={[styles.settingRow, styles.settingRowLast]}>
            <View style={styles.settingIconWrap}>
              <Info size={18} color={COLORS.white} />
            </View>
            <Text style={styles.settingText}>About</Text>
            <ChevronRight size={16} color={COLORS.grayDark} />
          </Pressable>
        </View>
      </View>

      <View style={styles.bottomSpacer} />

      <LanguagePicker
        visible={showLanguagePicker}
        onClose={() => setShowLanguagePicker(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  logoImage: {
    width: 90,
    height: 90,
    borderRadius: 22,
    marginBottom: SPACING.md,
  },
  appNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  appNameEnjoy: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  appNameTV: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: COLORS.red,
    letterSpacing: -0.5,
  },
  memberSince: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNumber: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '800' as const,
  },
  statLabel: {
    fontSize: FONTS.caption,
    color: COLORS.gray,
  },
  section: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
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
  cwScrollContent: {
    gap: SPACING.sm,
  },
  cwCard: {
    position: 'relative',
  },
  settingsSection: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  settingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  settingText: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '500' as const,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  languageFlag: {
    fontSize: 18,
  },
  languageLabel: {
    fontSize: FONTS.body,
    color: COLORS.gray,
  },
  bottomSpacer: {
    height: 120,
  },
});
