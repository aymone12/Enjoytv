import { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet, AppState, Modal, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import WebView from 'react-native-webview';
import * as ScreenOrientation from 'expo-screen-orientation';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, FONTS, SPACING } from '@/constants/theme';
import { type StreamSource } from '@/constants/servers';
import { ALWAYS_ALLOWED, ALWAYS_BLOCKED, AD_BLOCK_JS } from '@/constants/servers';
import { buildSources } from '@/services/streamSources';
import { setLastServer, saveProgress, addToHistory, saveContinueWatching } from '@/services/storage';
import { useTranslation } from '@/services/i18n';

type PlayerState = 'loading' | 'playing' | 'all_failed';

export default function PlayerScreen() {
  const { tmdbId, mediaType, title, season, episode, poster, backdrop, resumePosition } = useLocalSearchParams<{
    tmdbId: string;
    mediaType: 'movie' | 'tv';
    title: string;
    season?: string;
    episode?: string;
    poster?: string;
    backdrop?: string;
    resumePosition?: string;
  }>();
  const router = useRouter();
  const { t } = useTranslation();

  const [currentServerIndex, setCurrentServerIndex] = useState(0);
  const [serverStatuses, setServerStatuses] = useState<StreamSource['status'][]>(Array(8).fill('untried'));
  const [playerState, setPlayerState] = useState<PlayerState>('loading');
  const [showPicker, setShowPicker] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [playStartTime, setPlayStartTime] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);
  const overlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const sources = buildSources(
    mediaType,
    parseInt(tmdbId),
    season ? parseInt(season) : undefined,
    episode ? parseInt(episode) : undefined
  );
  const currentUrl = sources[currentServerIndex]?.url || '';

  const switchToNextServer = useCallback(() => {
    if (!isMountedRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    setServerStatuses((prev) => {
      const next = [...prev];
      next[currentServerIndex] = 'failed';
      return next;
    });

    const nextIndex = currentServerIndex + 1;
    if (nextIndex >= 8) {
      setPlayerState('all_failed');
      return;
    }

    setCurrentServerIndex(nextIndex);
    setServerStatuses((prev) => {
      const n = [...prev];
      n[nextIndex] = 'loading';
      return n;
    });
    setPlayerState('loading');
    timerRef.current = setTimeout(switchToNextServer, 6000);
  }, [currentServerIndex]);

  const resumeOffset = resumePosition ? parseInt(resumePosition) : 0;

  const saveWatchProgress = useCallback(() => {
    if (!playStartTime || !isMountedRef.current) return;
    const elapsed = Math.floor((Date.now() - playStartTime) / 1000) + resumeOffset;
    const estimatedDuration = mediaType === 'movie' ? 7200 : 2700;
    const percentage = Math.min(Math.round((elapsed / estimatedDuration) * 100), 90);

    if (percentage >= 5) {
      console.log('[player] Saving continue watching progress:', title, percentage + '%');
      void saveContinueWatching({
        id: parseInt(tmdbId),
        title: title || 'Unknown',
        poster_path: poster || null,
        backdrop_path: backdrop || null,
        posterUrl: poster || '',
        media_type: mediaType,
        position: elapsed,
        duration: estimatedDuration,
        percentage,
        lastWatched: Date.now(),
        season: season ? parseInt(season) : undefined,
        episode: episode ? parseInt(episode) : undefined,
      });
    }
  }, [playStartTime, tmdbId, title, mediaType, season, episode, poster, backdrop, resumeOffset]);

  const onServerSuccess = useCallback(() => {
    if (!isMountedRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    setServerStatuses((prev) => {
      const n = [...prev];
      n[currentServerIndex] = 'working';
      return n;
    });
    setPlayerState('playing');
    setPlayStartTime(Date.now());
    void setLastServer(currentServerIndex);

    void addToHistory({
      id: parseInt(tmdbId),
      title: title || 'Unknown',
      poster_path: null,
      media_type: mediaType,
      watchedAt: Date.now(),
      season: season ? parseInt(season) : undefined,
      episode: episode ? parseInt(episode) : undefined,
    });
  }, [currentServerIndex, tmdbId, title, mediaType, season, episode]);

  const adBlockFilter = (request: { url: string }): boolean => {
    try {
      const url = request.url.toLowerCase();
      if (ALWAYS_ALLOWED.some((a) => url.includes(a))) return true;
      if (ALWAYS_BLOCKED.some((b) => url.includes(b))) return false;
      return true;
    } catch {
      return true;
    }
  };

  const handleServerSelect = (index: number) => {
    setShowPicker(false);
    setTimeout(() => {
      if (!isMountedRef.current) return;
      setCurrentServerIndex(index);
      setServerStatuses((prev) => {
        const n = [...prev];
        n[index] = 'loading';
        return n;
      });
      setPlayerState('loading');
      timerRef.current = setTimeout(switchToNextServer, 6000);
    }, 100);
  };

  useEffect(() => {
    isMountedRef.current = true;

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        if (timerRef.current) clearTimeout(timerRef.current);
        saveWatchProgress();
      } else if (nextAppState === 'active') {
        if (playerState === 'loading' && timerRef.current === null) {
          timerRef.current = setTimeout(switchToNextServer, 6000);
        }
      }
    });

    try {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    } catch {}
    timerRef.current = setTimeout(switchToNextServer, 6000);

    return () => {
      isMountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressInterval.current) clearInterval(progressInterval.current);
      subscription.remove();
      saveWatchProgress();
      try {
        ScreenOrientation.unlockAsync().catch(() => {});
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (playerState === 'playing') {
      progressInterval.current = setInterval(() => {
        if (!isMountedRef.current) return;
        void saveProgress(mediaType, parseInt(tmdbId), {
          serverIndex: currentServerIndex,
          savedAt: Date.now(),
          season: season ? parseInt(season) : undefined,
          episode: episode ? parseInt(episode) : undefined,
        });
        saveWatchProgress();
      }, 15000);
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [playerState, currentServerIndex, mediaType, tmdbId, season, episode, saveWatchProgress]);

  useEffect(() => {
    if (playerState === 'playing') {
      overlayTimerRef.current = setTimeout(() => {
        setShowOverlay(false);
      }, 3000);
    }
    return () => {
      if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
    };
  }, [playerState, showOverlay]);

  const handleTap = () => {
    setShowOverlay(true);
  };

  if (playerState === 'all_failed') {
    return (
      <View style={styles.container}>
        <View style={styles.failedContainer}>
          <Text style={styles.failedEmoji}>⚠️</Text>
          <Text style={styles.failedTitle}>{t('player.contentUnavailable')}</Text>
          <Text style={styles.failedSubtitle}>{t('player.allFailed')}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              setCurrentServerIndex(0);
              setServerStatuses(Array(8).fill('untried'));
              setPlayerState('loading');
              timerRef.current = setTimeout(switchToNextServer, 6000);
            }}
          >
            <Text style={styles.retryButtonText}>{t('player.tryAgain')}</Text>
          </Pressable>
          <Pressable style={styles.goBackButton} onPress={() => router.back()}>
            <Text style={styles.goBackText}>{t('player.goBack')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {playerState === 'loading' && (
        <View style={styles.loadingOverlay}>
          <View style={styles.logo}>
            <Text style={styles.logoEnjoy}>Enjoy</Text>
            <Text style={styles.logoTV}>TV</Text>
          </View>
          <ActivityIndicator size="large" color={COLORS.red} style={styles.loader} />
          <Text style={styles.loadingTitle}>{title}</Text>
          <Text style={styles.loadingText}>{t('player.loadingPlayer')}</Text>
          <Text style={styles.loadingSubtext}>
            {t('player.tryingSource')} {currentServerIndex + 1} / 8...
          </Text>
          <Pressable style={styles.skipButton} onPress={switchToNextServer}>
            <Text style={styles.skipText}>{t('player.skipNext')}</Text>
          </Pressable>
        </View>
      )}

      <WebView
        key={String(currentServerIndex)}
        source={{ uri: currentUrl }}
        style={styles.webview}
        allowsFullscreenVideo={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsProtectedMedia={true}
        mixedContentMode="always"
        originWhitelist={['*']}
        thirdPartyCookiesEnabled={true}
        sharedCookiesEnabled={true}
        userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
        setSupportMultipleWindows={false}
        onLoadEnd={onServerSuccess}
        onError={switchToNextServer}
        onHttpError={switchToNextServer}
        onShouldStartLoadWithRequest={adBlockFilter}
        injectedJavaScript={AD_BLOCK_JS}
        onOpenWindow={() => {
          return false;
        }}
      />

      {playerState === 'playing' && showOverlay && (
        <Pressable style={styles.overlay} onPress={handleTap}>
          <View style={styles.overlayTop}>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <ChevronLeft size={28} color={COLORS.white} />
            </Pressable>
            <View style={styles.titleContainer}>
              <Text style={styles.overlayTitle} numberOfLines={1}>
                {title}
              </Text>
              {season && episode && (
                <Text style={styles.overlaySubtitle}>
                  S{season} · E{episode}
                </Text>
              )}
            </View>
          </View>
        </Pressable>
      )}

      {playerState === 'playing' && (
        <Pressable style={styles.sourcePill} onPress={() => setShowPicker(true)}>
          <View style={[styles.sourceDot, serverStatuses[currentServerIndex] === 'working' ? styles.sourceDotWorking : styles.sourceDotLoading]} />
          <Text style={styles.sourceText}>
            {t('player.source')} {currentServerIndex + 1}
          </Text>
        </Pressable>
      )}

      <Modal
        visible={showPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.pickerOverlay}>
          <Pressable style={styles.pickerBackdrop} onPress={() => setShowPicker(false)} />
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHandle} />
            <Text style={styles.pickerTitle}>{t('player.chooseSource')}</Text>
            {sources.map((source, index) => (
              <Pressable
                key={source.serverIndex}
                style={styles.pickerItem}
                onPress={() => handleServerSelect(index)}
              >
                <View style={[styles.statusDot, serverStatuses[index] === 'working' ? styles.statusworking : serverStatuses[index] === 'failed' ? styles.statusfailed : serverStatuses[index] === 'loading' ? styles.statusloading : styles.statusuntried]} />
                <View style={styles.pickerItemText}>
                  <Text style={styles.pickerItemName}>{source.name}</Text>
                  <Text style={styles.pickerItemQuality}>{source.title}</Text>
                </View>
                {index === currentServerIndex && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>{t('player.active')}</Text>
                  </View>
                )}
              </Pressable>
            ))}
            <Pressable style={styles.closeButton} onPress={() => setShowPicker(false)}>
              <Text style={styles.closeButtonText}>{t('player.close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  logo: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  logoEnjoy: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: COLORS.white,
  },
  logoTV: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: COLORS.red,
  },
  loader: {
    marginBottom: SPACING.lg,
  },
  loadingTitle: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '700' as const,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  loadingText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  loadingSubtext: {
    fontSize: FONTS.caption,
    color: COLORS.grayDark,
    marginBottom: SPACING.lg,
  },
  skipButton: {
    padding: SPACING.md,
  },
  skipText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
  },
  overlayTop: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 20 : 10,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    marginLeft: SPACING.md,
    alignItems: 'center',
  },
  overlayTitle: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  overlaySubtitle: {
    fontSize: FONTS.caption,
    color: COLORS.gray,
    marginTop: 2,
  },
  sourcePill: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    zIndex: 60,
  },
  sourceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  sourceDotWorking: {
    backgroundColor: COLORS.green,
  },
  sourceDotLoading: {
    backgroundColor: '#FFD700',
  },
  sourceText: {
    fontSize: FONTS.caption,
    color: COLORS.white,
  },
  pickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  pickerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  pickerContainer: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
  },
  pickerHandle: {
    width: 36,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  pickerTitle: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '700' as const,
    marginBottom: SPACING.md,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.md,
  },
  statusuntried: {
    backgroundColor: COLORS.grayDark,
  },
  statusloading: {
    backgroundColor: '#FFD700',
  },
  statusworking: {
    backgroundColor: COLORS.green,
  },
  statusfailed: {
    backgroundColor: COLORS.red,
  },
  pickerItemText: {
    flex: 1,
  },
  pickerItemName: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '600' as const,
  },
  pickerItemQuality: {
    fontSize: FONTS.caption,
    color: COLORS.gray,
    marginTop: 2,
  },
  activeBadge: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadgeText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  closeButton: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: FONTS.body,
    color: COLORS.gray,
  },
  failedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  failedEmoji: {
    fontSize: 60,
    marginBottom: SPACING.md,
  },
  failedTitle: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '800' as const,
    marginBottom: SPACING.sm,
  },
  failedSubtitle: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    marginBottom: SPACING.xl,
  },
  retryButton: {
    backgroundColor: COLORS.red,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  retryButtonText: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  goBackButton: {
    borderWidth: 1,
    borderColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: 8,
  },
  goBackText: {
    fontSize: FONTS.body,
    color: COLORS.white,
  },
});
