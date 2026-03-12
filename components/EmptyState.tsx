import { Text, View, Pressable, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '@/constants/theme';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ emoji, title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container} testID="empty-state">
      {emoji && <Text style={styles.emoji}>{emoji}</Text>}
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <Pressable style={styles.action} onPress={onAction}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  emoji: {
    fontSize: 60,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.pageTitle,
    color: COLORS.white,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  action: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.red,
    borderRadius: 8,
  },
  actionText: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
