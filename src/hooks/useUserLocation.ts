import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Coordinate } from '../types/destination';

export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'error';

interface UserLocationState {
  status: LocationStatus;
  coordinate: Coordinate | null;
  errorMessage: string | null;
  /** Asks for permission (only when called) and reads the current position. */
  requestLocation: () => Promise<void>;
  clearLocation: () => void;
}

const LOCATION_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out getting your location.')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * On-demand access to the user's current location. Permission is requested only
 * when `requestLocation` is called — never on mount.
 */
export function useUserLocation(): UserLocationState {
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [coordinate, setCoordinate] = useState<Coordinate | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const requestLocation = useCallback(async () => {
    setStatus('requesting');
    setErrorMessage(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!mounted.current) return;
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setStatus('denied');
        setErrorMessage(
          'Location permission was denied. The destination is still shown; allow location access in your settings to see where you are.',
        );
        return;
      }

      const position = await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        LOCATION_TIMEOUT_MS,
      );
      if (!mounted.current) return;
      setCoordinate({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      setStatus('granted');
    } catch (error: unknown) {
      if (!mounted.current) return;
      setStatus('error');
      setErrorMessage(
        error instanceof Error && error.message
          ? `Couldn't get your location: ${error.message}`
          : "Couldn't get your location.",
      );
    }
  }, []);

  const clearLocation = useCallback(() => {
    setCoordinate(null);
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  return { status, coordinate, errorMessage, requestLocation, clearLocation };
}
