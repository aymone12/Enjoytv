import { useState, useEffect, useRef } from 'react';
import { Pressable, Text, StyleSheet, Animated } from 'react-native';
import { Plus, Check } from 'lucide-react-native';
import { COLORS, FONTS, RADIUS } from '@/constants/theme';
import { isInWatchlist, addToWatchlist, removeFromWatchlist, type WatchlistItem } from '@/services/storage';

interface WatchlistButtonProps {
  item: WatchlistItem;
  variant?: 'filled' | 'outlined';
  onToggle?: (inWatchlist: boolean) => void;
}

export function WatchlistButton({ item, variant = 'outlined', onToggle }: WatchlistButtonProps) {
  const [inList, setInList] = useState(false);
  const [loading, setLoading] = useState(true);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    void isInWatchlist(item.id, item.media_type).then(setInList).finally(() => setLoading(false));
  }, [item.id, item.media_type]);

  const toggle = async () => {
    if (loading) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();

    const newState = !inList;
    if (newState) {
      await addToWatchlist(item);
    } else {
      await removeFromWatchlist(item.id, item.media_type);
    }
    setInList(newState);
    onToggle?.(newState);
  };

  const isFilled = variant === 'filled' || inList;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={[styles.button, isFilled ? styles.filled : styles.outlined]}
        onPress={toggle}
        disabled={loading}
        testID="watchlist-button"
      >
        {inList ? (
          <Check size={16} color={COLORS.white} />
        ) : (
          <Plus size={16} color={COLORS.white} />
        )}
        <Text style={styles.text}>
          {inList ? 'In Watchlist' : 'Add to Watchlist'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    marginTop: 8,
  },
  filled: {
    backgroundColor: 'rgba(229,9,20,0.15)',
    borderWidth: 1.5,
    borderColor: COLORS.red,
  },
  outlined: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  text: {
    fontSize: FONTS.body,
    fontWeight: '600' as const,
    color: COLORS.white,
  },
});
