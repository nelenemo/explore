import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { CATEGORIES, type Category } from '../types/destination';

interface CategoryChipsProps {
  /** `null` means "All". */
  selected: Category | null;
  onSelect: (category: Category | null) => void;
}

const OPTIONS: { label: string; value: Category | null }[] = [
  { label: 'All', value: null },
  ...CATEGORIES.map((category) => ({ label: category, value: category })),
];

export default function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      accessibilityRole="tablist"
    >
      {OPTIONS.map(({ label, value }) => {
        const isSelected = selected === value;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(value)}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  chip: {
    minHeight: MIN_TOUCH_TARGET - 8,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { ...typography.subhead, color: colors.textSecondary },
  labelSelected: { color: colors.white },
});
