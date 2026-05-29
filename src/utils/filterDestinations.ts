import type { Category, Destination } from '../types/destination';

export interface DestinationFilter {
  /** Free-text query matched case-insensitively against the destination name. */
  query?: string;
  /** `null`/`undefined` means all categories. */
  category?: Category | null;
}

export function filterDestinations(
  list: readonly Destination[],
  { query = '', category = null }: DestinationFilter,
): Destination[] {
  const normalizedQuery = query.trim().toLowerCase();

  return list.filter((destination) => {
    const matchesQuery =
      normalizedQuery === '' || destination.name.toLowerCase().includes(normalizedQuery);
    const matchesCategory = category === null || destination.category === category;
    return matchesQuery && matchesCategory;
  });
}
