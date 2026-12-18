/**
 * Reads OAuth redirect parameters from a URL (query string and hash) using
 * plain string parsing, so it behaves the same in browsers and React Native.
 */
export interface OAuthRedirectParams {
  code: string | null;
  error: string | null;
  errorDescription: string | null;
}

function parseParams(part: string): Map<string, string> {
  const params = new Map<string, string>();
  for (const pair of part.split('&')) {
    if (!pair) continue;
    const index = pair.indexOf('=');
    const rawKey = index === -1 ? pair : pair.slice(0, index);
    const rawValue = index === -1 ? '' : pair.slice(index + 1);
    try {
      params.set(
        decodeURIComponent(rawKey.replace(/\+/g, ' ')),
        decodeURIComponent(rawValue.replace(/\+/g, ' ')),
      );
    } catch {
      // ignore malformed pairs
    }
  }
  return params;
}

export function readOAuthRedirect(url: string): OAuthRedirectParams {
  const hashIndex = url.indexOf('#');
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex + 1);
  const queryIndex = beforeHash.indexOf('?');
  const query = queryIndex === -1 ? '' : beforeHash.slice(queryIndex + 1);

  const fromQuery = parseParams(query);
  const fromHash = parseParams(hash);
  const read = (key: string) => fromQuery.get(key) ?? fromHash.get(key) ?? null;

  return {
    code: read('code'),
    error: read('error'),
    errorDescription: read('error_description'),
  };
}
