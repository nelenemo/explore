import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export const FAVORITES_STORAGE_KEY = '@explore-nepal/favorite-ids';

export interface FavoritesContextValue {
  favoriteIds: string[];
  /** True until saved favorites have been read from storage. */
  isLoading: boolean;
  /** Set when reading or writing storage fails; favorites still work for this session. */
  storageError: string | null;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function parseStoredIds(raw: string | null): string[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((value): value is string => typeof value === 'string');
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Only write after the user changes something, so a failed or slow initial read
  // can never overwrite the saved favorites.
  const hasUserChanges = useRef(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        // Parse here (not inside the state updater) so bad data is caught below.
        const storedIds = parseStoredIds(raw);
        // Merge with anything favorited while storage was loading.
        setFavoriteIds((current) => Array.from(new Set([...storedIds, ...current])));
      })
      .catch((error: unknown) => {
        console.warn('Failed to load favorites', error);
        if (!cancelled) setLoadError('Saved favorites could not be loaded.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hasUserChanges.current) return;
    AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds))
      .then(() => setSaveError(null))
      .catch((error: unknown) => {
        console.warn('Failed to save favorites', error);
        setSaveError('Favorites could not be saved on this device.');
      });
  }, [favoriteIds]);

  const toggleFavorite = useCallback((id: string) => {
    hasUserChanges.current = true;
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [...current, id],
    );
  }, []);

  const removeFavorite = useCallback((id: string) => {
    hasUserChanges.current = true;
    setFavoriteIds((current) => current.filter((favoriteId) => favoriteId !== id));
  }, []);

  const storageError = saveError ?? loadError;

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoriteIds,
      isLoading,
      storageError,
      isFavorite: (id) => favoriteIds.includes(id),
      toggleFavorite,
      removeFavorite,
    }),
    [favoriteIds, isLoading, storageError, toggleFavorite, removeFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
