import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET } from '../constants/theme';

const STARS = [1, 2, 3, 4, 5] as const;

interface StarRatingProps {
  /** 0-5. Fractions are shown as half stars (rounded to the nearest half). */
  value: number;
  size?: number;
  /** When set, the stars become buttons and the user can pick a whole-number rating. */
  onChange?: (rating: number) => void;
  disabled?: boolean;
}

function iconFor(value: number, star: number): 'star' | 'star-half' | 'star-outline' {
  const rounded = Math.round(value * 2) / 2;
  if (rounded >= star) return 'star';
  if (rounded >= star - 0.5) return 'star-half';
  return 'star-outline';
}

export default function StarRating({ value, size = 18, onChange, disabled }: StarRatingProps) {
  if (!onChange) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={value > 0 ? `Rated ${value} out of 5` : 'Not rated yet'}
        style={styles.row}
      >
        {STARS.map((star) => (
          <Ionicons key={star} name={iconFor(value, star)} size={size} color={colors.star} />
        ))}
      </View>
    );
  }

  // Interactive: each star is at least a 44pt touch target.
  const padding = Math.max(0, (MIN_TOUCH_TARGET - size) / 2);
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {STARS.map((star) => (
        <Pressable
          key={star}
          accessibilityRole="radio"
          accessibilityLabel={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
          accessibilityState={{ selected: Math.round(value) === star, disabled: !!disabled }}
          disabled={disabled}
          onPress={() => onChange(star)}
          style={({ pressed }) => [{ padding }, pressed && styles.pressed, disabled && styles.disabled]}
        >
          <Ionicons
            name={Math.round(value) >= star ? 'star' : 'star-outline'}
            size={size}
            color={colors.star}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.5 },
});
