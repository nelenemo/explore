import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AccountButton from '../components/AccountButton';
import DestinationCard from '../components/DestinationCard';
import Screen from '../components/Screen';
import SearchBar from '../components/SearchBar';
import { colors, spacing, typography } from '../constants/theme';
import { destinations, featuredDestinations } from '../data/destinations';
import type { Destination } from '../types/destination';
import type { TabScreenProps } from '../types/navigation';

// "Popular" = everything not already shown in the Featured carousel.
const popularDestinations = destinations.filter((destination) => !destination.featured);

export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const [query, setQuery] = useState('');

  const openDestination = (destination: Destination) =>
    navigation.navigate('DestinationDetails', { destinationId: destination.id });

  const submitSearch = () => {
    navigation.navigate('Explore', { query: query.trim() });
    setQuery('');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.topRow}>
            <Text style={styles.eyebrow}>Namaste 🙏</Text>
            <AccountButton />
          </View>
          <Text style={styles.title}>Explore Nepal</Text>
          <Text style={styles.subtitle}>
            Lakes, temples, jungles and the roof of the world — find your next destination.
          </Text>
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={submitSearch}
          placeholder="Where do you want to go?"
          style={styles.search}
        />

        <Text style={styles.sectionTitle}>Featured</Text>
        <FlatList
          horizontal
          data={featuredDestinations}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DestinationCard destination={item} variant="featured" onPress={openDestination} />
          )}
          ItemSeparatorComponent={() => <View style={{ width: spacing.md }} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, styles.sectionTitleInline]}>Popular destinations</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Explore')}
            hitSlop={8}
            style={styles.seeAll}
          >
            <Text style={styles.seeAllText}>See all</Text>
          </Pressable>
        </View>
        <View style={styles.popularList}>
          {popularDestinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              variant="row"
              onPress={openDestination}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.xs },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { ...typography.subhead, color: colors.primary },
  title: { ...typography.largeTitle, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  search: { marginHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionTitle: {
    ...typography.title,
    fontSize: 20,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  horizontalList: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitleInline: { marginTop: 0, marginBottom: 0 },
  seeAll: { minHeight: 44, justifyContent: 'center' },
  seeAllText: { ...typography.subhead, color: colors.primary },
  popularList: { paddingHorizontal: spacing.lg, gap: spacing.md },
});
