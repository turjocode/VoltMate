const NOMINATIM_URL = "https://nominatim.openstreetmap.org";

const headers = {
  "User-Agent": "VoltMate/1.0",
  "Accept-Language": "en",
};

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

const CACHE_DURATION = 24 * 60 * 60 * 1000;
const REQUEST_INTERVAL = 1100;

let requestQueue = Promise.resolve();
let lastRequestTime = 0;

const getCached = (key: string) => {
  const entry = cache.get(key);

  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.data;
};

const setCached = (key: string, data: unknown) => {
  cache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_DURATION,
  });
};

const queuedFetch = async (url: URL) => {
  const request = requestQueue.then(async () => {
    const elapsed = Date.now() - lastRequestTime;
    const waitTime = Math.max(0, REQUEST_INTERVAL - elapsed);

    if (waitTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }

    lastRequestTime = Date.now();

    const response = await fetch(url, { headers });

    if (!response.ok) {
      throw new Error(`Nominatim returned ${response.status}`);
    }

    return response.json();
  });

  requestQueue = request.then(
    () => undefined,
    () => undefined
  );

  return request;
};

export const searchAddress = async (query: string) => {
  const cacheKey = `search:${query.toLowerCase()}`;
  const cached = getCached(cacheKey);

  if (cached) return cached;

  const url = new URL(`${NOMINATIM_URL}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "bd");

  const results = await queuedFetch(url);

  const data = results.map((item: any) => ({
    displayName: item.display_name,
    latitude: Number(item.lat),
    longitude: Number(item.lon),
  }));

  setCached(cacheKey, data);

  return data;
};

export const reverseAddress = async (
  latitude: number,
  longitude: number
) => {
  const cacheKey = `reverse:${latitude.toFixed(5)}:${longitude.toFixed(5)}`;
  const cached = getCached(cacheKey);

  if (cached) return cached;

  const url = new URL(`${NOMINATIM_URL}/reverse`);
  url.searchParams.set("lat", latitude.toString());
  url.searchParams.set("lon", longitude.toString());
  url.searchParams.set("format", "jsonv2");

  const result = await queuedFetch(url);

  const data = {
    displayName: result.display_name || "",
  };

  setCached(cacheKey, data);

  return data;
};