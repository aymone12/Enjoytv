import { MOVIE_SERVERS, TV_SERVERS, type StreamSource } from '@/constants/servers';

const CACHE_TTL_MS = 25 * 60 * 1000;
const cache = new Map<string, { sources: StreamSource[]; ts: number }>();

export function getCacheKey(type: 'movie' | 'tv', id: number, s?: number, e?: number): string {
  return type === 'movie' ? `movie:${id}` : `tv:${id}:${s}:${e}`;
}

export function getSourcesFromCache(key: string): StreamSource[] | null {
  const hit = cache.get(key);
  if (!hit || Date.now() - hit.ts > CACHE_TTL_MS) { 
    cache.delete(key); 
    return null; 
  }
  return hit.sources.map(s => ({ ...s, status: 'untried' as const }));
}

export function saveToCache(key: string, sources: StreamSource[]): void {
  cache.set(key, { sources, ts: Date.now() });
}

export function buildSources(type: 'movie' | 'tv', id: number, s?: number, e?: number): StreamSource[] {
  return type === 'movie'
    ? MOVIE_SERVERS.map(fn => fn(id))
    : TV_SERVERS.map(fn => fn(id, s ?? 1, e ?? 1));
}
