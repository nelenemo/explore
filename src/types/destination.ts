import type { ImageSourcePropType } from 'react-native';

export const CATEGORIES = ['Mountains', 'Nature', 'Culture', 'Adventure'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface Destination {
  id: string;
  name: string;
  /** Human-readable location, e.g. "Gandaki Province". */
  location: string;
  category: Category;
  /** One-line teaser used on cards. */
  tagline: string;
  description: string;
  image: ImageSourcePropType;
  coordinate: Coordinate;
  featured: boolean;
}
