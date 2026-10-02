import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'explore-nepal.auth-token';

/**
 * Stores the JWT. On iPhone it goes in the Keychain (via expo-secure-store).
 * Browsers have no secure storage, so on web it uses localStorage, which any script
 * running on the page can read - fine for this demo, but a production web app should
 * use an httpOnly cookie instead.
 */
const useSecureStore = Platform.OS !== 'web';

export async function loadToken(): Promise<string | null> {
  try {
    return useSecureStore
      ? await SecureStore.getItemAsync(TOKEN_KEY)
      : await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function saveToken(token: string): Promise<void> {
  if (useSecureStore) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } else {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }
}

export async function clearToken(): Promise<void> {
  try {
    if (useSecureStore) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Nothing useful to do; the in-memory session is already cleared.
  }
}
