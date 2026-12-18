/**
 * WEB storage: the browser's localStorage behind the same async API as the
 * native Keychain/Keystore adapter (storage.ts). Metro picks this file on web.
 * Access is wrapped because storage can be blocked (private mode, embeds).
 */
async function getItem(key: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore: the value only lives for this visit
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const storage = { getItem, setItem, removeItem };
