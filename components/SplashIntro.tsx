import { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

interface SplashIntroProps {
  onFinish: () => void;
}

export function SplashIntro({ onFinish }: SplashIntroProps) {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(20)).current;
  const barWidth = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const bgImageOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(bgImageOpacity, {
      toValue: 0.15,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(taglineTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(barWidth, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: false,
      }),
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      pulseLoop.stop();
      onFinish();
    });

    pulseLoop.start();
  }, []);

  const animatedBarWidth = barWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 120],
  });

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <View style={styles.darkBg} />

      <Animated.Image
        source={{ uri: 'https://image.tmdb.org/t/p/w780/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg' }}
        style={[styles.bgImage, { opacity: bgImageOpacity }]}
        resizeMode="cover"
      />

      <View style={styles.blackOverlay} />

      <View style={styles.bgPattern}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.bgLine,
              {
                top: height * 0.1 + i * (height * 0.16),
                opacity: 0.03 + i * 0.01,
                transform: [{ rotate: '-12deg' }],
              },
            ]}
          />
        ))}
      </View>

      <Animated.View
        style={[
          styles.glowCircle,
          {
            opacity: glowOpacity,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <View style={styles.logoRow}>
          <Text style={styles.logoEnjoy}>Enjoy</Text>
          <Text style={styles.logoTV}>TV</Text>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.taglineContainer,
          {
            opacity: taglineOpacity,
            transform: [{ translateY: taglineTranslateY }],
          },
        ]}
      >
        <Text style={styles.tagline}>Watch Everything. Enjoy Anywhere.</Text>
      </Animated.View>

      <View style={styles.barContainer}>
        <View style={styles.barTrack}>
          <Animated.View
            style={[
              styles.barFill,
              { width: animatedBarWidth },
            ]}
          />
        </View>
      </View>

      <Animated.View style={[styles.versionContainer, { opacity: taglineOpacity }]}>
        <Text style={styles.versionText}>v1.0</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  darkBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: width,
    height: height,
  },
  blackOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
  },
  bgPattern: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  bgLine: {
    position: 'absolute',
    left: -width * 0.3,
    width: width * 1.6,
    height: 1,
    backgroundColor: COLORS.red,
  },
  glowCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(229, 9, 20, 0.12)',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoEnjoy: {
    fontSize: 46,
    fontWeight: '800' as const,
    color: COLORS.white,
    letterSpacing: -1,
    textShadowColor: 'rgba(229, 9, 20, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  logoTV: {
    fontSize: 46,
    fontWeight: '800' as const,
    color: COLORS.red,
    letterSpacing: -1,
    textShadowColor: 'rgba(229, 9, 20, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
  },
  taglineContainer: {
    marginBottom: 40,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.gray,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
  },
  barContainer: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
  },
  barTrack: {
    width: 120,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: 3,
    backgroundColor: COLORS.red,
    borderRadius: 2,
  },
  versionContainer: {
    position: 'absolute',
    bottom: 60,
  },
  versionText: {
    fontSize: 11,
    color: COLORS.grayDark,
    letterSpacing: 1,
  },
});
