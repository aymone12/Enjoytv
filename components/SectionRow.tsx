import { Text, View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { COLORS, FONTS, SPACING } from '@/constants/theme';

interface SectionRowProps {
  title: string;
  children: React.ReactNode;
  onSeeAll?: () => void;
  accentColor?: string;
}

export function SectionRow({ title, children, onSeeAll, accentColor = COLORS.red }: SectionRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
          <Text style={styles.title}>{title}</Text>
        </View>
        {onSeeAll && (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <Text style={[styles.seeAll, { color: accentColor }]}>See All</Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginBottom: 10,
    marginTop: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accentBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  title: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '700' as const,
  },
  seeAll: {
    fontSize: FONTS.body,
    fontWeight: '600' as const,
  },
  scrollContent: {
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    gap: 10,
  },
});
