import Ionicons from '@expo/vector-icons/Ionicons';
import { useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import EmptyState from '../components/EmptyState';
import DestinationMap from '../components/map/DestinationMap';
import Screen from '../components/Screen';
import {
  colors,
  MAX_CONTENT_WIDTH,
  MIN_TOUCH_TARGET,
  radius,
  shadow,
  spacing,
  typography,
} from '../constants/theme';
import { getDestinationById } from '../data/destinations';
import { useUserLocation } from '../hooks/useUserLocation';
import type { RootStackScreenProps } from '../types/navigation';

interface BannerProps {
  message: string;
  onDismiss: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

function Banner({ message, onDismiss, actionLabel, onAction }: BannerProps) {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="warning-outline" size={18} color={colors.danger} />
      <View style={styles.bannerBody}>
        <Text style={styles.bannerText}>{message}</Text>
        {actionLabel && onAction && (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
            <Text style={styles.bannerAction}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss message"
        onPress={onDismiss}
        hitSlop={10}
      >
        <Ionicons name="close" size={18} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

export default function MapScreen({ navigation, route }: RootStackScreenProps<'Map'>) {
  const destination = getDestinationById(route.params.destinationId);
  const { status, coordinate, errorMessage, requestLocation, clearLocation } = useUserLocation();
  const [mapError, setMapError] = useState<string | null>(null);
  const [dismissedLocationError, setDismissedLocationError] = useState(false);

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

  const isRequesting = status === 'requesting';

  const onLocationPress = () => {
    if (coordinate) {
      clearLocation();
      return;
    }
    setDismissedLocationError(false);
    void requestLocation();
  };

  return (
    <View style={styles.container}>
      <DestinationMap destination={destination} userLocation={coordinate} onError={setMapError} />

      <View style={styles.bannerWrap} pointerEvents="box-none">
        {mapError && <Banner message={mapError} onDismiss={() => setMapError(null)} />}
        {errorMessage && !dismissedLocationError && (
          <Banner
            message={errorMessage}
            onDismiss={() => setDismissedLocationError(true)}
            actionLabel={status === 'denied' && Platform.OS !== 'web' ? 'Open Settings' : undefined}
            onAction={() => void Linking.openSettings()}
          />
        )}
      </View>

      <View style={styles.panelWrap} pointerEvents="box-none">
        <View style={styles.panel}>
          <View style={styles.panelRow}>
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
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: isRequesting }}
            disabled={isRequesting}
            onPress={onLocationPress}
            style={({ pressed }) => [styles.locationButton, pressed && styles.pressed]}
          >
            {isRequesting ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons
                name={coordinate ? 'close-circle-outline' : 'navigate-outline'}
                size={18}
                color={colors.primary}
              />
            )}
            <Text style={styles.locationButtonText}>
              {isRequesting ? 'Finding you…' : coordinate ? 'Hide my location' : 'Show my location'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bannerWrap: {
    position: 'absolute',
    top: spacing.md,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    // Leave room for Leaflet's zoom buttons in the top-left corner on web.
    paddingLeft: Platform.OS === 'web' ? 56 : spacing.lg,
    gap: spacing.sm,
  },
  banner: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH - spacing.lg * 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    ...shadow,
  },
  bannerBody: { flex: 1, gap: spacing.xs },
  bannerText: { ...typography.caption, color: colors.danger },
  bannerAction: { ...typography.caption, color: colors.primaryDark, fontWeight: '700' },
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
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow,
  },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
  locationButton: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  locationButtonText: { ...typography.subhead, color: colors.primary },
  pressed: { opacity: 0.7 },
});
