import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, type MapMarker } from 'react-native-maps';

import { colors } from '../../constants/theme';
import { DESTINATION_DELTA, type DestinationMapProps } from './DestinationMap.types';

/**
 * Native iOS map using Apple Maps through react-native-maps (no API key required).
 * NOTE: not verifiable on Windows/Expo Web — must be validated on macOS/Xcode or a real iPhone.
 */
export default function DestinationMap({ destination, userLocation, style }: DestinationMapProps) {
  const mapRef = useRef<MapView>(null);
  const markerRef = useRef<MapMarker>(null);
  const { latitude, longitude } = destination.coordinate;

  useEffect(() => {
    if (!userLocation) return;
    // Frame both the destination and the user's position.
    mapRef.current?.fitToCoordinates([destination.coordinate, userLocation], {
      edgePadding: { top: 80, right: 60, bottom: 220, left: 60 },
      animated: true,
    });
  }, [destination.coordinate, userLocation]);

  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_DEFAULT}
      style={[StyleSheet.absoluteFill, style]}
      initialRegion={{
        latitude,
        longitude,
        latitudeDelta: DESTINATION_DELTA,
        longitudeDelta: DESTINATION_DELTA,
      }}
      showsUserLocation={Boolean(userLocation)}
      showsCompass
      onMapReady={() => markerRef.current?.showCallout()}
    >
      <Marker
        ref={markerRef}
        coordinate={destination.coordinate}
        title={destination.name}
        description={destination.location}
        pinColor={colors.primary}
      />
    </MapView>
  );
}
