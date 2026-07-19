import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import DestinationCard from '../components/DestinationCard';
import EmptyState from '../components/EmptyState';
import Screen from '../components/Screen';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { getDestinationById } from '../data/destinations';
import { useFavorites } from '../hooks/useFavorites';
import type { Destination } from '../types/destination';
import type { TabScreenProps } from '../types/navigation';

export default function FavoritesScreen({ navigation }: TabScreenProps<'Favorites'>) {
  const { favoriteIds, isLoading, storageError, removeFavorite } = useFavorites();

  const favorites = useMemo(
    () =>
      favoriteIds
        .map((id) => getDestinationById(id))
        .filter((destination): destination is Destination => destination !== undefined),
    [favoriteIds],
  );

  const openDestination = (destination: Destination) =>
    navigation.navigate('DestinationDetails', { destinationId: destination.id });

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Favorites</Text>
        {favorites.length > 0 && (
          <Text style={styles.subtitle}>
            {favorites.length === 1 ? '1 saved destination' : `${favorites.length} saved destinations`}
          </Text>
        )}
      </View>

      {storageError && (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Ionicons name="warning-outline" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{storageError}</Text>
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              icon="heart-outline"
              title="No favorites yet"
              message="Tap Save on any destination to keep it here for later."
              actionLabel="Explore destinations"
              onAction={() => navigation.navigate('Explore')}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.item}>
              <DestinationCard
                destination={item}
                variant="row"
                onPress={openDestination}
                style={styles.card}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name} from favorites`}
                onPress={() => removeFavorite(item.id)}
                style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}
              >
                <Ionicons name="heart" size={22} color={colors.accent} />
              </Pressable>
            </View>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.xs },
  title: { ...typography.largeTitle, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: { ...typography.caption, color: colors.danger, flex: 1 },
  loader: { marginTop: spacing.xxl },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  item: { position: 'relative' },
  card: { paddingRight: MIN_TOUCH_TARGET },
  removeButton: {
    position: 'absolute',
    right: spacing.xs,
    top: 0,
    bottom: 0,
    width: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});
