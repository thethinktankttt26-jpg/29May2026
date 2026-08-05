const cache =
  new Map<string, string>();

export function getCachedHtml(
  url: string
): string | null {

  return cache.get(url) ?? null;

}

export function cacheHtml(
  url: string,
  html: string
) {

  cache.set(
    url,
    html
  );

}

export function clearCache() {

  cache.clear();

}