import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import DestinationCard from '../components/DestinationCard';
import Screen from '../components/Screen';
import { colors, MAX_CONTENT_WIDTH, spacing, typography } from '../constants/theme';
import { destinations } from '../data/destinations';
import type { Destination } from '../types/destination';
import type { TabScreenProps } from '../types/navigation';

const NUM_COLUMNS = 2;

export default function ExploreScreen({ navigation }: TabScreenProps<'Explore'>) {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_CONTENT_WIDTH);
  const cardWidth = (contentWidth - spacing.lg * 2 - spacing.md * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

  const openDestination = (destination: Destination) =>
    navigation.navigate('DestinationDetails', { destinationId: destination.id });

  return (
    <Screen>
      <FlatList
        data={destinations}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Explore</Text>
            <Text style={styles.subtitle}>Discover {destinations.length} places across Nepal</Text>
          </View>
        }
        renderItem={({ item }) => (
          <DestinationCard
            destination={item}
            onPress={openDestination}
            style={{ width: cardWidth }}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  row: { gap: spacing.md },
  header: { paddingTop: spacing.lg, gap: spacing.xs, marginBottom: spacing.sm },
  title: { ...typography.largeTitle, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
});
