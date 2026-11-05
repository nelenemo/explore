import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadow, spacing, typography } from '../constants/theme';
import { useRatings } from '../context/RatingsContext';
import type { Destination } from '../types/destination';
import StarRating from './StarRating';

type Variant = 'featured' | 'compact' | 'row';

interface DestinationCardProps {
  destination: Destination;
  onPress: (destination: Destination) => void;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}

export default function DestinationCard({
  destination,
  onPress,
  variant = 'compact',
  style,
}: DestinationCardProps) {
  const isRow = variant === 'row';
  const { average, count } = useRatings().getSummary(destination.id);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${destination.name}, ${destination.location}`}
      onPress={() => onPress(destination)}
      style={({ pressed }) => [
        styles.card,
        isRow && styles.rowCard,
        variant === 'featured' && styles.featuredCard,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Image
        source={destination.image}
        style={[styles.image, variant === 'featured' && styles.featuredImage, isRow && styles.rowImage]}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={[styles.body, isRow && styles.rowBody]}>
        <Text style={styles.name} numberOfLines={1}>
          {destination.name}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {destination.location}
          </Text>
        </View>
        {count > 0 && (
          <View style={styles.ratingRow}>
            <StarRating value={average} size={13} />
            <Text style={styles.ratingText}>
              {average.toFixed(1)} ({count})
            </Text>
          </View>
        )}
        {variant !== 'compact' && (
          <Text style={styles.tagline} numberOfLines={2}>
            {destination.tagline}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow,
  },
  featuredCard: { width: 260 },
  rowCard: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  image: { width: '100%', height: 130, backgroundColor: colors.border },
  featuredImage: { height: 170 },
  rowImage: { width: 96, height: 96 },
  body: { padding: spacing.md, gap: spacing.xs },
  rowBody: { flex: 1 },
  name: { ...typography.headline, color: colors.text },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { ...typography.caption, color: colors.textSecondary, flexShrink: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  ratingText: { ...typography.caption, color: colors.textSecondary },
  tagline: { ...typography.caption, color: colors.textMuted, fontWeight: '400' },
});
