import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { FAVORITES_STORAGE_KEY, FavoritesProvider } from '../src/context/FavoritesContext';
import { useFavorites } from '../src/hooks/useFavorites';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const wrapper = ({ children }: { children: ReactNode }) => (
  <FavoritesProvider>{children}</FavoritesProvider>
);

async function renderFavorites() {
  const hook = await renderHook(() => useFavorites(), { wrapper });
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
}

describe('FavoritesProvider', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('starts empty when nothing is stored', async () => {
    const { result } = await renderFavorites();
    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.storageError).toBeNull();
  });

  it('loads saved favorites on start', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['pokhara', 'lumbini']));
    const { result } = await renderFavorites();
    expect(result.current.favoriteIds).toEqual(['pokhara', 'lumbini']);
    expect(result.current.isFavorite('pokhara')).toBe(true);
    expect(result.current.isFavorite('chitwan')).toBe(false);
  });

  it('toggles favorites and persists every change', async () => {
    const { result } = await renderFavorites();

    await act(() => result.current.toggleFavorite('kathmandu'));
    expect(result.current.isFavorite('kathmandu')).toBe(true);
    await waitFor(async () =>
      expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe(JSON.stringify(['kathmandu'])),
    );

    await act(() => result.current.toggleFavorite('kathmandu'));
    expect(result.current.isFavorite('kathmandu')).toBe(false);
    await waitFor(async () =>
      expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe(JSON.stringify([])),
    );
  });

  it('removes a favorite', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['pokhara', 'nagarkot']));
    const { result } = await renderFavorites();

    await act(() => result.current.removeFavorite('pokhara'));
    expect(result.current.favoriteIds).toEqual(['nagarkot']);
  });

  it('does not overwrite stored favorites before they have loaded', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['mustang']));
    await renderFavorites();
    expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(FAVORITES_STORAGE_KEY, '[]');
  });

  it('ignores malformed stored data and reports the problem', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, '{not json');
    const { result } = await renderFavorites();
    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.storageError).toBe('Saved favorites could not be loaded.');
  });

  it('keeps the stored data when reading it fails', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['pokhara']));
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('read failed'));
    (AsyncStorage.setItem as jest.Mock).mockClear();

    const { result } = await renderFavorites();
    expect(result.current.storageError).toBe('Saved favorites could not be loaded.');
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe(JSON.stringify(['pokhara']));
  });

  it('reports a save failure but keeps the in-memory change', async () => {
    const { result } = await renderFavorites();
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('disk full'));

    await act(() => result.current.toggleFavorite('chitwan'));
    expect(result.current.isFavorite('chitwan')).toBe(true);
    await waitFor(() =>
      expect(result.current.storageError).toBe('Favorites could not be saved on this device.'),
    );
  });

  it('throws a helpful error when used outside the provider', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useFavorites())).rejects.toThrow(
      'useFavorites must be used inside a FavoritesProvider',
    );
    errorSpy.mockRestore();
  });
});
