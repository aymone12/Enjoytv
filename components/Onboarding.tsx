import { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS } from '@/constants/theme';
import {
  Zap,
  Clock,
  PlusCircle,
  Search,
  Monitor,
  Grid3x3,
  Flame,
  Star,
  Sparkles,
  Heart,
} from 'lucide-react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const POSTER_URLS = [
  'https://image.tmdb.org/t/p/w342/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
  'https://image.tmdb.org/t/p/w342/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
  'https://image.tmdb.org/t/p/w342/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
  'https://image.tmdb.org/t/p/w342/vZloFAK7NmvMGKE7LsyaFRdFHEn.jpg',
  'https://image.tmdb.org/t/p/w342/mBaXZ95R2OxueZhvQbcEWy2DqyO.jpg',
  'https://image.tmdb.org/t/p/w342/1E5baAaEse26fej7uHcjOgEERB2.jpg',
];

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnims = useRef([0, 1, 2, 3].map(() => new Animated.Value(30))).current;
  const opacityAnims = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  const TOTAL_PAGES = 4;

  const animatePageContent = useCallback((page: number) => {
    slideAnims[page].setValue(30);
    opacityAnims[page].setValue(0);

    Animated.parallel([
      Animated.timing(opacityAnims[page], {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnims[page], {
        toValue: 0,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progressWidth, {
      toValue: (page + 1) / TOTAL_PAGES,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [slideAnims, opacityAnims, progressWidth]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    animatePageContent(0);
  }, [fadeAnim, animatePageContent]);

  const goToPage = useCallback((page: number) => {
    scrollRef.current?.scrollTo({ x: page * SCREEN_WIDTH, animated: true });
    setCurrentPage(page);
    animatePageContent(page);
  }, [animatePageContent]);

  const handleNext = useCallback(() => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();

    if (currentPage < TOTAL_PAGES - 1) {
      goToPage(currentPage + 1);
    } else {
      onComplete();
    }
  }, [currentPage, goToPage, onComplete, buttonScale]);

  const handleScroll = useCallback((event: any) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (page !== currentPage && page >= 0 && page < TOTAL_PAGES) {
      setCurrentPage(page);
      animatePageContent(page);
    }
  }, [currentPage, animatePageContent]);

  const renderDots = () => (
    <View style={styles.dotsRow}>
      {Array.from({ length: TOTAL_PAGES }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === currentPage ? styles.dotActive : styles.dotInactive,
          ]}
        />
      ))}
    </View>
  );

  const renderPosterGrid = () => (
    <View style={styles.posterGrid}>
      {POSTER_URLS.map((url, i) => (
        <View key={i} style={[styles.posterWrap, { transform: [{ rotate: `${(i % 2 === 0 ? -3 : 3)}deg` }] }]}>
          <Image
            source={{ uri: url }}
            style={styles.posterImage}
            resizeMode="cover"
          />
        </View>
      ))}
    </View>
  );

  const renderCategoryChips = () => (
    <View style={styles.chipRow}>
      <View style={[styles.chip, { backgroundColor: COLORS.red }]}>
        <Text style={styles.chipText}>Movies</Text>
      </View>
      <View style={[styles.chip, { backgroundColor: COLORS.red }]}>
        <Text style={styles.chipText}>TV Shows</Text>
      </View>
      <View style={[styles.chip, { backgroundColor: COLORS.purple }]}>
        <Text style={styles.chipText}>Anime</Text>
      </View>
    </View>
  );

  const renderFeatureIcon = (icon: React.ReactNode, label: string) => (
    <View style={styles.featureIconBox}>
      <View style={styles.featureIconCircle}>
        {icon}
      </View>
      <Text style={styles.featureIconLabel}>{label}</Text>
    </View>
  );

  const renderFeatureRow = (icon: React.ReactNode, title: string, subtitle?: string) => (
    <View style={styles.featureRow}>
      <View style={styles.featureRowIcon}>{icon}</View>
      <View style={styles.featureRowText}>
        <Text style={styles.featureTitle}>{title}</Text>
        {subtitle && <Text style={styles.featureSubtitle}>{subtitle}</Text>}
      </View>
    </View>
  );

  const page1Content = (
    <Animated.View style={[styles.page, { opacity: opacityAnims[0], transform: [{ translateY: slideAnims[0] }] }]}>
      <View style={styles.page1Top}>
        <Text style={styles.logoLarge}>
          <Text style={styles.logoWhite}>Enjoy</Text>
          <Text style={styles.logoRed}>TV</Text>
        </Text>
        <Text style={styles.tagline}>Watch Everything. Enjoy Anywhere.</Text>
        {renderCategoryChips()}
      </View>
      <View style={styles.posterSection}>
        {renderPosterGrid()}
        <LinearGradient
          colors={['transparent', COLORS.background]}
          style={styles.posterGradient}
        />
      </View>
    </Animated.View>
  );

  const page2Content = (
    <Animated.View style={[styles.page, { opacity: opacityAnims[1], transform: [{ translateY: slideAnims[1] }] }]}>
      <LinearGradient
        colors={['#0a1628', COLORS.background]}
        style={styles.page2Bg}
      />
      <View style={styles.page2Content}>
        <Text style={styles.pageHeading}>Never Run Out of Content</Text>
        <Text style={styles.pageDesc}>Thousands of movies, shows, and anime updated daily.</Text>
        <View style={styles.miniPosterRow}>
          {POSTER_URLS.slice(0, 5).map((url, i) => (
            <View key={i} style={styles.miniPosterWrap}>
              <Image source={{ uri: url }} style={styles.miniPoster} resizeMode="cover" />
            </View>
          ))}
        </View>
        <View style={styles.featureIconsRow}>
          {renderFeatureIcon(<Flame size={24} color={COLORS.red} />, 'Trending')}
          {renderFeatureIcon(<Star size={24} color={COLORS.gold} />, 'Top Rated')}
          {renderFeatureIcon(<Sparkles size={24} color={COLORS.green} />, 'New\nReleases')}
          {renderFeatureIcon(<Heart size={24} color="#FF6B6B" />, 'Popular')}
        </View>
      </View>
    </Animated.View>
  );

  const page3Content = (
    <Animated.View style={[styles.page, { opacity: opacityAnims[2], transform: [{ translateY: slideAnims[2] }] }]}>
      <View style={styles.page3Top}>
        <View style={styles.miniLogo}>
          <View style={styles.miniLogoIcon}>
            <View style={styles.playTriangle} />
          </View>
          <Text style={styles.miniLogoText}>EnjoyTV</Text>
        </View>
        <Text style={styles.pageHeading}>Never Buffer Again</Text>
        <Text style={styles.pageDesc}>EnjoyTV finds the fastest server instantly so your stream never stops.</Text>
        <View style={styles.progressBarDemo}>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[COLORS.red, '#ff3333']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressFill}
            />
          </View>
        </View>
      </View>
      <View style={styles.featuresList}>
        {renderFeatureRow(<Zap size={22} color={COLORS.gold} />, 'Instant Server Switching')}
        {renderFeatureRow(<Monitor size={22} color={COLORS.blue} />, 'HD and 4K Quality')}
        {renderFeatureRow(<Sparkles size={22} color={COLORS.green} />, 'Smart Adaptive Streaming')}
        {renderFeatureRow(<Clock size={22} color={COLORS.red} />, '99.9% Uptime Reliability')}
      </View>
    </Animated.View>
  );

  const page4Content = (
    <Animated.View style={[styles.page, { opacity: opacityAnims[3], transform: [{ translateY: slideAnims[3] }] }]}>
      <LinearGradient
        colors={['rgba(229,9,20,0.08)', COLORS.background]}
        style={styles.page4Bg}
      />
      <View style={styles.page4Content}>
        <Text style={styles.pageHeading}>Your Cinema Everywhere</Text>
        <View style={styles.page4Features}>
          {renderFeatureRow(<Clock size={22} color={COLORS.blue} />, 'Track Progress', 'Pick up where you left off.')}
          {renderFeatureRow(<PlusCircle size={22} color={COLORS.green} />, 'Watchlist', 'Save shows to watch later.')}
          {renderFeatureRow(<Search size={22} color={COLORS.purple} />, 'Smart Search', 'Find content easily.')}
          {renderFeatureRow(<Monitor size={22} color={COLORS.red} />, 'HD Streaming', 'Crystal clear quality.')}
          {renderFeatureRow(<Grid3x3 size={22} color={COLORS.gold} />, 'All Categories', 'Explore every genre.')}
        </View>
      </View>
    </Animated.View>
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
      >
        <View style={styles.pageContainer}>{page1Content}</View>
        <View style={styles.pageContainer}>{page2Content}</View>
        <View style={styles.pageContainer}>{page3Content}</View>
        <View style={styles.pageContainer}>{page4Content}</View>
      </ScrollView>

      <View style={styles.bottomSection}>
        {renderDots()}
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              currentPage === TOTAL_PAGES - 1 && styles.startButton,
            ]}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>
              {currentPage === TOTAL_PAGES - 1 ? 'START WATCHING' : 'Next'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  pageContainer: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  page: {
    flex: 1,
    paddingTop: SCREEN_HEIGHT * 0.08,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'web' ? 30 : 50,
    paddingHorizontal: 24,
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingTop: 12,
  },
  dotsRow: {
    flexDirection: 'row',
    marginBottom: 18,
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.red,
  },
  dotInactive: {
    width: 8,
    backgroundColor: COLORS.grayDark,
  },
  nextButton: {
    width: SCREEN_WIDTH - 48,
    height: 54,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.red,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  startButton: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  nextButtonText: {
    color: COLORS.red,
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  logoLarge: {
    fontSize: 48,
    fontWeight: '900' as const,
    marginBottom: 8,
  },
  logoWhite: {
    color: COLORS.white,
    fontSize: 48,
    fontWeight: '900' as const,
  },
  logoRed: {
    color: COLORS.red,
    fontSize: 48,
    fontWeight: '900' as const,
  },
  tagline: {
    color: COLORS.gray,
    fontSize: 15,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  chipText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  page1Top: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  posterSection: {
    flex: 1,
    marginTop: 10,
    overflow: 'hidden',
  },
  posterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  posterWrap: {
    width: (SCREEN_WIDTH - 80) / 3,
    height: ((SCREEN_WIDTH - 80) / 3) * 1.5,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  posterGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  page2Bg: {
    ...StyleSheet.absoluteFillObject,
  },
  page2Content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  pageHeading: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800' as const,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  pageDesc: {
    color: COLORS.gray,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  miniPosterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
  },
  miniPosterWrap: {
    width: (SCREEN_WIDTH - 96) / 5,
    height: ((SCREEN_WIDTH - 96) / 5) * 1.5,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  miniPoster: {
    width: '100%',
    height: '100%',
  },
  featureIconsRow: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
  },
  featureIconBox: {
    alignItems: 'center',
    width: 72,
  },
  featureIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIconLabel: {
    color: COLORS.gray,
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500' as const,
  },
  page3Top: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 36,
  },
  miniLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  miniLogoIcon: {
    width: 28,
    height: 20,
    backgroundColor: COLORS.red,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftColor: COLORS.white,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 2,
  },
  miniLogoText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  progressBarDemo: {
    width: SCREEN_WIDTH * 0.7,
    marginTop: 16,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    width: '65%',
    borderRadius: 3,
  },
  featuresList: {
    paddingHorizontal: 32,
    gap: 28,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureRowIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureRowText: {
    flex: 1,
  },
  featureTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  featureSubtitle: {
    color: COLORS.gray,
    fontSize: 13,
    marginTop: 2,
  },
  page4Bg: {
    ...StyleSheet.absoluteFillObject,
  },
  page4Content: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  page4Features: {
    width: '100%',
    paddingHorizontal: 8,
    gap: 26,
    marginTop: 24,
  },
});
