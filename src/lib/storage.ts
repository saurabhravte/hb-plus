import * as SecureStore from 'expo-secure-store';

/**
 * NATIVE storage (iOS Keychain / Android Keystore). The web version is storage.web.ts.
 * Used for the Supabase session and small preferences (theme, welcome seen).
 *
 * Why not AsyncStorage? It is unencrypted, so tokens would sit in plain text.
 * Why chunks? SecureStore warns above ~2 KB per value and a Supabase session
 * (access + refresh token + user JSON) is larger, so values are split into
 * numbered chunks: `<key>.count`, `<key>.0`, `<key>.1`, ...
 */
const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function readCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(countKey(key));
  const count = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(count) ? count : 0;
}

async function removeItem(key: string): Promise<void> {
  const count = await readCount(key);
  await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(chunkKey(key, i))),
  );
  await SecureStore.deleteItemAsync(countKey(key));
}

async function getItem(key: string): Promise<string | null> {
  const count = await readCount(key);
  if (count === 0) return null;
  const chunks = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(chunkKey(key, i))),
  );
  if (chunks.some((chunk) => chunk === null)) {
    await removeItem(key); // corrupted entry: start clean rather than crash
    return null;
  }
  return chunks.join('');
}

async function setItem(key: string, value: string): Promise<void> {
  await removeItem(key);
  const count = Math.ceil(value.length / CHUNK_SIZE);
  await Promise.all(
    Array.from({ length: count }, (_, i) =>
      SecureStore.setItemAsync(chunkKey(key, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)),
    ),
  );
  await SecureStore.setItemAsync(countKey(key), String(count));
}

export const storage = { getItem, setItem, removeItem };
