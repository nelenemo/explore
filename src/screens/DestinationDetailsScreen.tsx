import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../constants/theme';
import type { RootStackScreenProps } from '../types/navigation';

export default function DestinationDetailsScreen({
  navigation,
  route,
}: RootStackScreenProps<'DestinationDetails'>) {
  const { destinationId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={typography.title}>Destination: {destinationId}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('Map', { destinationId })}
        style={styles.link}
      >
        <Text style={styles.linkText}>View on Map</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, gap: spacing.lg },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { ...typography.subhead, color: colors.primary },
});
