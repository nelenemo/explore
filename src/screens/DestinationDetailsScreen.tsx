import Ionicons from '@expo/vector-icons/Ionicons';
import { useLayoutEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import FavoriteButton from '../components/FavoriteButton';
import ReviewsSection from '../components/ReviewsSection';
import Screen from '../components/Screen';
import StarRating from '../components/StarRating';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { useRatings } from '../context/RatingsContext';
import { getDestinationById } from '../data/destinations';
import type { RootStackScreenProps } from '../types/navigation';

export default function DestinationDetailsScreen({
  navigation,
  route,
}: RootStackScreenProps<'DestinationDetails'>) {
  const destination = getDestinationById(route.params.destinationId);
  const { average, count } = useRatings().getSummary(route.params.destinationId);

  useLayoutEffect(() => {
    navigation.setOptions({ title: destination?.name ?? 'Not found' });
  }, [navigation, destination]);

  if (!destination) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="alert-circle-outline"
          title="Destination not found"
          message="This destination is no longer available."
          actionLabel="Browse destinations"
          onAction={() => navigation.navigate('Tabs', { screen: 'Explore' })}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Image
          source={destination.image}
          style={styles.hero}
          resizeMode="cover"
          accessibilityLabel={`Photo of ${destination.name}`}
        />
        <View style={styles.body}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{destination.category}</Text>
          </View>
          <Text style={styles.name}>{destination.name}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.location}>{destination.location}</Text>
          </View>

          {count > 0 && (
            <View style={styles.ratingRow}>
              <StarRating value={average} size={18} />
              <Text style={styles.ratingText}>
                {average.toFixed(1)} ({count} {count === 1 ? 'rating' : 'ratings'})
              </Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{destination.description}</Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Map', { destinationId: destination.id })}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Ionicons name="map-outline" size={18} color={colors.white} />
              <Text style={styles.primaryButtonText}>View on Map</Text>
            </Pressable>
            <FavoriteButton destinationId={destination.id} destinationName={destination.name} />
          </View>

          <ReviewsSection destinationId={destination.id} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xxl },
  hero: { width: '100%', height: 280, backgroundColor: colors.border },
  body: {
    marginTop: -radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  badgeText: { ...typography.caption, color: colors.primaryDark },
  name: { ...typography.largeTitle, color: colors.text },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  location: { ...typography.subhead, color: colors.textSecondary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ratingText: { ...typography.subhead, color: colors.textSecondary },
  sectionTitle: { ...typography.headline, color: colors.text, marginTop: spacing.lg },
  description: { ...typography.body, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  primaryButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET + 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  primaryButtonText: { ...typography.headline, fontSize: 16, color: colors.white },
  pressed: { opacity: 0.85 },
});
