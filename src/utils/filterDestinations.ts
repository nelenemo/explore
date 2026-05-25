import type { Destination } from '../types/destination';

export interface DestinationFilter {
  /** Free-text query matched case-insensitively against the destination name. */
  query?: string;
}

export function filterDestinations(
  list: readonly Destination[],
  { query = '' }: DestinationFilter,
): Destination[] {
  const normalizedQuery = query.trim().toLowerCase();

  return list.filter((destination) =>
    normalizedQuery === '' ? true : destination.name.toLowerCase().includes(normalizedQuery),
  );
}
