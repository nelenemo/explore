import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '../constants/theme';
import type { TabScreenProps } from '../types/navigation';

export default function ExploreScreen(_props: TabScreenProps<'Explore'>) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={typography.largeTitle}>Explore</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
});
