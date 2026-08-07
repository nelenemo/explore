import { destinations, featuredDestinations, getDestinationById } from '../src/data/destinations';
import { CATEGORIES } from '../src/types/destination';

// Approximate bounding box of Nepal.
const NEPAL_BOUNDS = { minLat: 26.3, maxLat: 30.5, minLon: 80.0, maxLon: 88.3 };

describe('destination data', () => {
  it('contains the six sample destinations', () => {
    expect(destinations.map((destination) => destination.id)).toEqual([
      'pokhara',
      'kathmandu',
      'chitwan',
      'mustang',
      'lumbini',
      'nagarkot',
    ]);
  });

  it('has unique ids', () => {
    const ids = destinations.map((destination) => destination.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(destinations.map((destination) => [destination.name, destination] as const))(
    '%s has complete details and coordinates inside Nepal',
    (_name, destination) => {
      expect(destination.name.trim()).not.toBe('');
      expect(destination.location.trim()).not.toBe('');
      expect(destination.description.length).toBeGreaterThan(50);
      expect(destination.image).toBeTruthy();
      expect(CATEGORIES).toContain(destination.category);

      const { latitude, longitude } = destination.coordinate;
      expect(latitude).toBeGreaterThan(NEPAL_BOUNDS.minLat);
      expect(latitude).toBeLessThan(NEPAL_BOUNDS.maxLat);
      expect(longitude).toBeGreaterThan(NEPAL_BOUNDS.minLon);
      expect(longitude).toBeLessThan(NEPAL_BOUNDS.maxLon);
    },
  );

  it('covers every category', () => {
    const used = new Set(destinations.map((destination) => destination.category));
    CATEGORIES.forEach((category) => expect(used).toContain(category));
  });

  it('looks up destinations by id', () => {
    expect(getDestinationById('lumbini')?.name).toBe('Lumbini');
    expect(getDestinationById('does-not-exist')).toBeUndefined();
  });

  it('exposes featured destinations', () => {
    expect(featuredDestinations.length).toBeGreaterThan(0);
    expect(featuredDestinations.every((destination) => destination.featured)).toBe(true);
  });
});
