import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'auth-token';

// SecureStore (Android Keystore) holds the login token. It does not exist on web,
// where the app is only used for development previews, so fall back to AsyncStorage.
const isWeb = Platform.OS === 'web';

export const tokenStorage = {
  get: (): Promise<string | null> =>
    isWeb ? AsyncStorage.getItem(TOKEN_KEY) : SecureStore.getItemAsync(TOKEN_KEY),
  set: (token: string): Promise<void> =>
    isWeb ? AsyncStorage.setItem(TOKEN_KEY, token) : SecureStore.setItemAsync(TOKEN_KEY, token),
  clear: (): Promise<void> =>
    isWeb ? AsyncStorage.removeItem(TOKEN_KEY) : SecureStore.deleteItemAsync(TOKEN_KEY),
};
