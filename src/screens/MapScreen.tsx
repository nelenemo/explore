import Ionicons from '@expo/vector-icons/Ionicons';
import { useLayoutEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import DestinationMap from '../components/map/DestinationMap';
import Screen from '../components/Screen';
import { colors, MAX_CONTENT_WIDTH, radius, shadow, spacing, typography } from '../constants/theme';
import { getDestinationById } from '../data/destinations';
import type { RootStackScreenProps } from '../types/navigation';

export default function MapScreen({ navigation, route }: RootStackScreenProps<'Map'>) {
  const destination = getDestinationById(route.params.destinationId);

  useLayoutEffect(() => {
    navigation.setOptions({ title: destination ? `${destination.name} map` : 'Map' });
  }, [navigation, destination]);

  if (!destination) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="alert-circle-outline"
          title="Destination not found"
          message="We couldn't find this destination to show on the map."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  return (
    <View style={styles.container}>
      <DestinationMap destination={destination} />

      <View style={styles.panelWrap} pointerEvents="box-none">
        <View style={styles.panel}>
          <View style={styles.panelIcon}>
            <Ionicons name="location" size={20} color={colors.primary} />
          </View>
          <View style={styles.panelText}>
            <Text style={styles.panelTitle}>{destination.name}</Text>
            <Text style={styles.panelSubtitle}>
              {destination.coordinate.latitude.toFixed(4)}°N,{' '}
              {destination.coordinate.longitude.toFixed(4)}°E
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  panelWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.xl,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  panel: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH - spacing.lg * 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow,
  },
  panelIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  panelText: { flex: 1, gap: 2 },
  panelTitle: { ...typography.headline, color: colors.text },
  panelSubtitle: { ...typography.caption, color: colors.textSecondary },
});
