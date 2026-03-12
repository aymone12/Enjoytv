import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WatchlistItem {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  media_type: 'movie' | 'tv';
  year?: string;
  addedAt: number;
}

export interface HistoryItem {
  id: number;
  title: string;
  poster_path: string | null;
  media_type: 'movie' | 'tv';
  watchedAt: number;
  season?: number;
  episode?: number;
}

export interface ProgressItem {
  serverIndex: number;
  savedAt: number;
  season?: number;
  episode?: number;
}

export interface ContinueWatchingItem {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  posterUrl?: string;
  media_type: 'movie' | 'tv';
  position: number;
  duration: number;
  percentage: number;
  lastWatched: number;
  season?: number;
  episode?: number;
}

export interface AppSettings {
  defaultServer: number;
  quality: 'auto' | 'best' | '1080p' | '720p' | 'sd';
  autoplay: boolean;
  language?: string;
}

const KEYS = {
  WATCHLIST: 'enjoytv_watchlist',
  HISTORY: 'enjoytv_history',
  SETTINGS: 'enjoytv_settings',
  LAST_SERVER: 'enjoytv_last_server',
  ONBOARDING_DONE: 'enjoytv_onboarding_done',
  CONTINUE_WATCHING: 'enjoytv_continue_watching',
} as const;

export async function getWatchlist(): Promise<WatchlistItem[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.WATCHLIST);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addToWatchlist(item: WatchlistItem): Promise<void> {
  const list = await getWatchlist();
  if (!list.find(i => i.id === item.id && i.media_type === item.media_type)) {
    list.push(item);
    await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(list));
  }
}

export async function removeFromWatchlist(id: number, mediaType: 'movie' | 'tv'): Promise<void> {
  const list = await getWatchlist();
  const filtered = list.filter(i => !(i.id === id && i.media_type === mediaType));
  await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(filtered));
}

export async function isInWatchlist(id: number, mediaType: 'movie' | 'tv'): Promise<boolean> {
  const list = await getWatchlist();
  return !!list.find(i => i.id === id && i.media_type === mediaType);
}

export async function getHistory(): Promise<HistoryItem[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addToHistory(item: HistoryItem): Promise<void> {
  const list = await getHistory();
  const filtered = list.filter(i => !(i.id === item.id && i.media_type === item.media_type));
  filtered.unshift(item);
  if (filtered.length > 20) filtered.pop();
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(filtered));
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (data) return JSON.parse(data);
  } catch {}
  return { defaultServer: 0, quality: 'auto', autoplay: true };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function getLastServer(): Promise<number> {
  try {
    const data = await AsyncStorage.getItem(KEYS.LAST_SERVER);
    return data ? Math.min(parseInt(data), 7) : 0;
  } catch {
    return 0;
  }
}

export async function setLastServer(index: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.LAST_SERVER, String(index));
}

export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(KEYS.ONBOARDING_DONE);
    return val === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING_DONE, 'true');
}

export function getProgressKey(mediaType: 'movie' | 'tv', id: number): string {
  return `progress_${mediaType}_${id}`;
}

export async function saveProgress(mediaType: 'movie' | 'tv', id: number, progress: ProgressItem): Promise<void> {
  await AsyncStorage.setItem(getProgressKey(mediaType, id), JSON.stringify(progress));
}

export async function getProgress(mediaType: 'movie' | 'tv', id: number): Promise<ProgressItem | null> {
  try {
    const data = await AsyncStorage.getItem(getProgressKey(mediaType, id));
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function getContinueWatching(): Promise<ContinueWatchingItem[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CONTINUE_WATCHING);
    const items: ContinueWatchingItem[] = data ? JSON.parse(data) : [];
    return items
      .filter(i => i.percentage >= 5 && i.percentage < 95)
      .sort((a, b) => b.lastWatched - a.lastWatched);
  } catch {
    console.log('[storage] Failed to get continue watching');
    return [];
  }
}

export async function saveContinueWatching(item: ContinueWatchingItem): Promise<void> {
  try {
    const list = await getAllContinueWatching();
    const filtered = list.filter(i => !(i.id === item.id && i.media_type === item.media_type));
    if (item.percentage >= 95) {
      await AsyncStorage.setItem(KEYS.CONTINUE_WATCHING, JSON.stringify(filtered));
      return;
    }
    filtered.unshift(item);
    if (filtered.length > 30) filtered.pop();
    await AsyncStorage.setItem(KEYS.CONTINUE_WATCHING, JSON.stringify(filtered));
    console.log('[storage] Saved continue watching:', item.title, item.percentage + '%');
  } catch {
    console.log('[storage] Failed to save continue watching');
  }
}

async function getAllContinueWatching(): Promise<ContinueWatchingItem[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CONTINUE_WATCHING);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function getContinueWatchingForItem(mediaType: 'movie' | 'tv', id: number): Promise<ContinueWatchingItem | null> {
  try {
    const list = await getAllContinueWatching();
    return list.find(i => i.id === id && i.media_type === mediaType) ?? null;
  } catch {
    return null;
  }
}

export async function removeContinueWatching(id: number, mediaType: 'movie' | 'tv'): Promise<void> {
  try {
    const list = await getAllContinueWatching();
    const filtered = list.filter(i => !(i.id === id && i.media_type === mediaType));
    await AsyncStorage.setItem(KEYS.CONTINUE_WATCHING, JSON.stringify(filtered));
  } catch {
    console.log('[storage] Failed to remove continue watching');
  }
}
