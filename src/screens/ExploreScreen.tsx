import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import CategoryChips from '../components/CategoryChips';
import DestinationCard from '../components/DestinationCard';
import EmptyState from '../components/EmptyState';
import Screen from '../components/Screen';
import SearchBar from '../components/SearchBar';
import { colors, MAX_CONTENT_WIDTH, spacing, typography } from '../constants/theme';
import { destinations } from '../data/destinations';
import type { Category, Destination } from '../types/destination';
import type { TabScreenProps } from '../types/navigation';
import { filterDestinations } from '../utils/filterDestinations';

const NUM_COLUMNS = 2;

export default function ExploreScreen({ navigation, route }: TabScreenProps<'Explore'>) {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_CONTENT_WIDTH);
  const cardWidth = (contentWidth - spacing.lg * 2 - spacing.md * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

  const [query, setQuery] = useState(route.params?.query ?? '');
  const [category, setCategory] = useState<Category | null>(null);

  // A search submitted from Home arrives as a route param.
  const incomingQuery = route.params?.query;
  useEffect(() => {
    if (incomingQuery !== undefined) {
      setQuery(incomingQuery);
      navigation.setParams({ query: undefined });
    }
  }, [incomingQuery, navigation]);

  const results = useMemo(
    () => filterDestinations(destinations, { query, category }),
    [query, category],
  );

  const openDestination = (destination: Destination) =>
    navigation.navigate('DestinationDetails', { destinationId: destination.id });

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <SearchBar value={query} onChangeText={setQuery} />
      </View>
      <View style={styles.chips}>
        <CategoryChips selected={category} onSelect={setCategory} />
      </View>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No destinations found"
            message="Try a different name or category."
            actionLabel="Clear filters"
            onAction={() => {
              setQuery('');
              setCategory(null);
            }}
          />
        }
        ListHeaderComponent={
          results.length === 0 ? undefined : (
            <Text style={styles.count}>
              {results.length === 1 ? '1 destination' : `${results.length} destinations`}
            </Text>
          )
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
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  title: { ...typography.largeTitle, color: colors.text },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  row: { gap: spacing.md },
  chips: { marginTop: spacing.md },
  count: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md },
});
