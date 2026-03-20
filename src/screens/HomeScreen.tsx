import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '../constants/theme';
import type { TabScreenProps } from '../types/navigation';

export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Text style={typography.largeTitle}>Explore Nepal</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('DestinationDetails', { destinationId: 'pokhara' })}
          style={styles.link}
        >
          <Text style={styles.linkText}>Open Pokhara details</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { ...typography.subhead, color: colors.primary },
});
