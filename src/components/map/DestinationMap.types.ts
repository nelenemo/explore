import type { StyleProp, ViewStyle } from 'react-native';

import type { Coordinate, Destination } from '../../types/destination';

/** Shared contract for every platform implementation of the destination map. */
export interface DestinationMapProps {
  destination: Destination;
  /** The user's position, when they have chosen to share it. */
  userLocation?: Coordinate | null;
  /** Called when the map cannot be displayed (e.g. tiles failed to load). */
  onError?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

/** Zoom used to frame a single destination (degrees of latitude/longitude shown). */
export const DESTINATION_DELTA = 0.08;
