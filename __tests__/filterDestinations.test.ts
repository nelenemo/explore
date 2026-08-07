import { destinations } from '../src/data/destinations';
import { filterDestinations } from '../src/utils/filterDestinations';

const names = (list: { name: string }[]) => list.map((destination) => destination.name);

describe('filterDestinations', () => {
  it('returns every destination when no filter is applied', () => {
    expect(filterDestinations(destinations, {})).toHaveLength(destinations.length);
  });

  it('matches names case-insensitively and ignores surrounding whitespace', () => {
    expect(names(filterDestinations(destinations, { query: '  POKH ' }))).toEqual(['Pokhara']);
  });

  it('matches partial names', () => {
    expect(names(filterDestinations(destinations, { query: 'man' }))).toEqual([
      'Kathmandu',
      'Lo Manthang',
    ]);
  });

  it('filters by category', () => {
    expect(names(filterDestinations(destinations, { category: 'Culture' }))).toEqual([
      'Kathmandu',
      'Lumbini',
    ]);
  });

  it('combines query and category', () => {
    expect(names(filterDestinations(destinations, { query: 'lo', category: 'Mountains' }))).toEqual([
      'Lo Manthang',
    ]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterDestinations(destinations, { query: 'pokhara', category: 'Nature' })).toEqual([]);
  });

  it('does not mutate the input list', () => {
    const copy = [...destinations];
    filterDestinations(destinations, { query: 'x' });
    expect(destinations).toEqual(copy);
  });
});
