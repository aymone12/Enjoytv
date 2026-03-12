import { Text, View, Pressable, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '@/constants/theme';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong', onRetry }: ErrorStateProps) {
  return (
    <View style={styles.container} testID="error-state">
      <Text style={styles.emoji}>⚠️</Text>
      <Text style={styles.title}>Error</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable style={styles.retry} onPress={onRetry}>
          <Text style={styles.retryText}>Try Again</Text>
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
  },
  message: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  retry: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.red,
    borderRadius: 8,
  },
  retryText: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
