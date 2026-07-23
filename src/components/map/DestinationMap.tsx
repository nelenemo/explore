import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../constants/theme';
import type { DestinationMapProps } from './DestinationMap.types';

/**
 * Fallback for platforms without a dedicated map implementation.
 * iOS uses DestinationMap.ios.tsx and the browser uses DestinationMap.web.tsx;
 * this file also gives TypeScript a single module to resolve.
 */
export default function DestinationMap({ destination, style }: DestinationMapProps) {
  const { latitude, longitude } = destination.coordinate;
  return (
    <View style={[styles.container, style]} accessibilityRole="summary">
      <Ionicons name="map-outline" size={40} color={colors.textMuted} />
      <Text style={styles.title}>Map not available on this platform</Text>
      <Text style={styles.coords}>
        {destination.name}: {latitude.toFixed(4)}, {longitude.toFixed(4)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  title: { ...typography.headline, color: colors.text, textAlign: 'center' },
  coords: { ...typography.caption, color: colors.textSecondary },
});
