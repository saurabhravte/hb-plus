/**
 * Imported first by the root layout.
 * - URL / URLSearchParams: React Native's built-ins are incomplete; Supabase
 *   and the shared OAuth error parser need the full WHATWG versions.
 * - crypto.getRandomValues: lets Supabase create a strong random PKCE verifier.
 */
import 'react-native-url-polyfill/auto';
import { getRandomValues } from 'expo-crypto';

type CryptoLike = { getRandomValues?: typeof getRandomValues };
const globalWithCrypto = globalThis as unknown as { crypto?: CryptoLike };

if (!globalWithCrypto.crypto) {
  globalWithCrypto.crypto = {};
}
if (typeof globalWithCrypto.crypto.getRandomValues !== 'function') {
  globalWithCrypto.crypto.getRandomValues = getRandomValues;
}
