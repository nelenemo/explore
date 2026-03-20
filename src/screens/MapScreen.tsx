import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../constants/theme';
import type { RootStackScreenProps } from '../types/navigation';

export default function MapScreen({ route }: RootStackScreenProps<'Map'>) {
  return (
    <View style={styles.container}>
      <Text style={typography.title}>Map for {route.params.destinationId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
});
