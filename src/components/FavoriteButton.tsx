import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { useFavorites } from '../hooks/useFavorites';

interface FavoriteButtonProps {
  destinationId: string;
  destinationName: string;
}

export default function FavoriteButton({ destinationId, destinationName }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(destinationId);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? `Remove ${destinationName} from favorites` : `Add ${destinationName} to favorites`}
      onPress={() => toggleFavorite(destinationId)}
      style={({ pressed }) => [styles.button, saved && styles.buttonSaved, pressed && styles.pressed]}
    >
      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={colors.accent} />
      <Text style={styles.label}>{saved ? 'Saved' : 'Save'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET + 6,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  buttonSaved: { borderColor: colors.accent, backgroundColor: '#FFF1F2' },
  label: { ...typography.headline, fontSize: 16, color: colors.text },
  pressed: { opacity: 0.85 },
});
