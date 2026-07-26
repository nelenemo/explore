import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { useEffect, useRef, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/theme';
import type { DestinationMapProps } from './DestinationMap.types';

const DESTINATION_ZOOM = 12;
const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Pin drawn with CSS so no marker image assets need bundling. */
function createPin(color: string): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** Interactive browser map (Leaflet + OpenStreetMap tiles, no API key). */
export default function DestinationMap({ destination, userLocation, onError, style }: DestinationMapProps) {
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  // Create the map once per destination.
  useEffect(() => {
    // On web, a React Native View ref is the underlying DOM element.
    const element = containerRef.current as unknown as HTMLElement | null;
    if (!element) return;

    const { latitude, longitude } = destination.coordinate;
    const map = L.map(element, { zoomControl: true }).setView([latitude, longitude], DESTINATION_ZOOM);
    mapRef.current = map;

    let reportedTileError = false;
    L.tileLayer(OSM_TILES, { maxZoom: 19, attribution: OSM_ATTRIBUTION })
      .on('tileerror', () => {
        if (reportedTileError) return;
        reportedTileError = true;
        onErrorRef.current?.('Some map tiles could not be loaded. Check your internet connection.');
      })
      .addTo(map);

    L.marker([latitude, longitude], {
      icon: createPin(colors.primary),
      title: destination.name,
      alt: `${destination.name} marker`,
      keyboard: true,
    })
      .addTo(map)
      .bindPopup(
        `<strong>${escapeHtml(destination.name)}</strong><br/>${escapeHtml(destination.location)}`,
      )
      .openPopup();

    // The container may be laid out after Leaflet initialises; recompute its size.
    const resizeTimer = setTimeout(() => map.invalidateSize(), 0);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      userMarkerRef.current = null;
    };
  }, [destination]);

  // Show (or hide) the user's location.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    if (!userLocation) return;

    const userPoint = L.latLng(userLocation.latitude, userLocation.longitude);
    userMarkerRef.current = L.circleMarker(userPoint, {
      radius: 8,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2563EB',
      fillOpacity: 1,
    })
      .addTo(map)
      .bindTooltip('You are here');
    const { latitude, longitude } = destination.coordinate;
    map.fitBounds(L.latLngBounds([userPoint, L.latLng(latitude, longitude)]), {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, 180],
    });
  }, [userLocation, destination]);

  return <View ref={containerRef} style={[StyleSheet.absoluteFill, styles.map, style]} />;
}

const styles = StyleSheet.create({
  map: { backgroundColor: '#E5E3DF' },
});
