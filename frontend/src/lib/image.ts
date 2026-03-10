const FALLBACK_IMAGE = '/api/image';

export function getDisplayImageUrl(imageUrl?: string | null, cacheKey?: string) {
  const params = new URLSearchParams();

  if (imageUrl) {
    params.set('url', imageUrl);
  }

  if (cacheKey) {
    params.set('key', cacheKey);
  }

  const query = params.toString();
  return query ? `${FALLBACK_IMAGE}?${query}` : FALLBACK_IMAGE;
}
