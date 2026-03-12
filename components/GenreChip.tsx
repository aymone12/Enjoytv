import { Pressable, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, FONTS } from '@/constants/theme';

interface GenreChipProps {
  label: string;
  active?: boolean;
  onPress: () => void;
}

export function GenreChip({ label, active = false, onPress }: GenreChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        active && styles.active,
      ]}
      testID="genre-chip"
    >
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  active: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  text: {
    fontSize: 13,
    color: COLORS.gray,
  },
  activeText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
