import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { StyleSheet, View, Platform } from 'react-native';
import { Home, Search, Tv, Sparkles, Bookmark, User } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { useTranslation } from '@/services/i18n';

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () =>
          Platform.OS === 'web' ? (
            <View style={[StyleSheet.absoluteFill, styles.tabBarWebBg]} />
          ) : (
            <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="dark" />
          ),
        tabBarActiveTintColor: COLORS.red,
        tabBarInactiveTintColor: '#555555',
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <Home size={size - 2} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: t('tabs.search'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <Search size={size - 2} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="tv-shows"
        options={{
          title: t('tabs.tvShows'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <Tv size={size - 2} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="anime"
        options={{
          title: t('tabs.anime'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <Sparkles size={size - 2} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: t('tabs.watchlist'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <Bookmark size={size - 2} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconWrap}>
              {color === COLORS.red && <View style={styles.activeIndicator} />}
              <User size={size - 2} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderTopWidth: 0.5,
    borderTopColor: '#2A2A2A',
    elevation: 0,
  },
  tabBarWebBg: {
    backgroundColor: 'rgba(13,13,13,0.95)',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600' as const,
    marginTop: -2,
  },
  tabItem: {
    paddingTop: 4,
  },
  iconWrap: {
    alignItems: 'center',
  },
  activeIndicator: {
    width: 4,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.red,
    marginBottom: 2,
  },
});
