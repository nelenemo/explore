import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

import DestinationCard from '../components/DestinationCard';
import Screen from '../components/Screen';
import SearchBar from '../components/SearchBar';
import { colors, spacing, typography } from '../constants/theme';
import { featuredDestinations } from '../data/destinations';
import type { Destination } from '../types/destination';
import type { TabScreenProps } from '../types/navigation';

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
          <Text style={styles.eyebrow}>Namaste 🙏</Text>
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
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.xs },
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
});
