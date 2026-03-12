import { COLORS } from '@/constants/theme';

const BASE = 'https://api.themoviedb.org/3';
const TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwMzdmZjA2ZDQ2ZDFjYWJmMjc5Yzc2YmUyYmZiNGYxNiIsIm5iZiI6MTc1Nzk4NjkyMy40MTYsInN1YiI6IjY4YzhjMDZiMDUxNGU2ZGQ1MTVkNGE1ZSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.a2gzoAzddmiodbb-3b5MN6dYwH5ys2IgsTag8ueyCBE';

const apiCache = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 10 * 60 * 1000;

async function tmdb<T>(path: string): Promise<T> {
  const key = path;
  const hit = apiCache.get(key);
  if (hit && Date.now() - hit.ts < CACHE_TTL) return hit.data as T;

  const res = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  const data = await res.json() as T;
  apiCache.set(key, { data, ts: Date.now() });
  return data;
}

export const img = {
  poster:   (p: string|null) => p ? `https://image.tmdb.org/t/p/w342${p}` : null,
  backdrop: (p: string|null) => p ? `https://image.tmdb.org/t/p/w780${p}` : null,
  cast:     (p: string|null) => p ? `https://image.tmdb.org/t/p/w185${p}` : null,
  episode:  (p: string|null) => p ? `https://image.tmdb.org/t/p/w300${p}` : null,
};

export function qualityBadge(count: number, avg: number): { label: string; color: string } {
  if (count > 5000 && avg > 8.0) return { label: '4K', color: COLORS.green };
  if (count > 1000 && avg > 7.0) return { label: 'HD', color: COLORS.blue };
  return { label: 'SD', color: COLORS.gray };
}

export interface MovieResult {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  overview?: string;
  genre_ids?: number[];
}

export interface TVResult {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  first_air_date?: string;
  overview?: string;
  genre_ids?: number[];
}

export interface MovieDetails extends MovieResult {
  runtime?: number;
  genres?: { id: number; name: string }[];
  credits?: { cast: { id: number; name: string; profile_path: string | null }[] };
  videos?: { results: { key: string; type: string; site: string }[] };
  similar?: { results: MovieResult[] };
  release_dates?: { results: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
}

export interface TVDetails extends TVResult {
  number_of_seasons?: number;
  genres?: { id: number; name: string }[];
  credits?: { cast: { id: number; name: string; profile_path: string | null }[] };
  videos?: { results: { key: string; type: string; site: string }[] };
  similar?: { results: TVResult[] };
}

export interface SeasonDetails {
  id: number;
  season_number: number;
  name: string;
  poster_path: string | null;
  episodes: {
    id: number;
    episode_number: number;
    name: string;
    overview: string;
    still_path: string | null;
    runtime?: number;
    air_date?: string;
  }[];
}

export interface SearchResult {
  id: number;
  media_type: 'movie' | 'tv' | 'person';
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
}

export const Movies = {
  trending:  (p = 1) => tmdb<{ results: MovieResult[] }>(`/trending/movie/week?page=${p}`),
  popular:   (p = 1) => tmdb<{ results: MovieResult[] }>(`/movie/popular?page=${p}`),
  topRated:  (p = 1) => tmdb<{ results: MovieResult[] }>(`/movie/top_rated?page=${p}`),
  nowPlaying:(p = 1) => tmdb<{ results: MovieResult[] }>(`/movie/now_playing?page=${p}`),
  upcoming:  (p = 1) => tmdb<{ results: MovieResult[] }>(`/movie/upcoming?page=${p}`),
  details:   (id: number) => tmdb<MovieDetails>(`/movie/${id}?append_to_response=credits,videos,similar,release_dates`),
  byGenre:   (id: number, sort = 'popularity.desc', p = 1) => tmdb<{ results: MovieResult[]; page: number; total_pages: number; total_results: number }>(`/discover/movie?with_genres=${id}&sort_by=${sort}&vote_count.gte=50&page=${p}`),
  genres:    () => tmdb<{ genres: { id: number; name: string }[] }>('/genre/movie/list'),
};

export const TV = {
  trending:  (p = 1) => tmdb<{ results: TVResult[] }>(`/trending/tv/week?page=${p}`),
  popular:   (p = 1) => tmdb<{ results: TVResult[] }>(`/tv/popular?page=${p}`),
  topRated:  (p = 1) => tmdb<{ results: TVResult[] }>(`/tv/top_rated?page=${p}`),
  airing:    (p = 1) => tmdb<{ results: TVResult[] }>(`/tv/airing_today?page=${p}`),
  onTheAir:  (p = 1) => tmdb<{ results: TVResult[] }>(`/tv/on_the_air?page=${p}`),
  details:   (id: number) => tmdb<TVDetails>(`/tv/${id}?append_to_response=credits,videos,similar`),
  season:    (id: number, s: number) => tmdb<SeasonDetails>(`/tv/${id}/season/${s}`),
  byGenre:   (id: number, sort = 'popularity.desc', p = 1) => tmdb<{ results: TVResult[]; page: number; total_pages: number; total_results: number }>(`/discover/tv?with_genres=${id}&sort_by=${sort}&vote_count.gte=50&page=${p}`),
  genres:    () => tmdb<{ genres: { id: number; name: string }[] }>('/genre/tv/list'),
};

export const Anime = {
  popular:   (p = 1) => tmdb<{ results: TVResult[] }>(`/discover/tv?with_genres=16&with_origin_country=JP&sort_by=popularity.desc&page=${p}`),
  topRated:  (p = 1) => tmdb<{ results: TVResult[] }>(`/discover/tv?with_genres=16&with_origin_country=JP&sort_by=vote_average.desc&vote_count.gte=300&page=${p}`),
  movies:    (p = 1) => tmdb<{ results: MovieResult[] }>(`/discover/movie?with_genres=16&with_origin_country=JP&sort_by=popularity.desc&page=${p}`),
};

export const searchAll = (q: string, p = 1) => tmdb<{ results: SearchResult[] }>(`/search/multi?query=${encodeURIComponent(q)}&page=${p}`);

export const PLATFORM_PROVIDERS = {
  netflix: { id: 8, name: 'Netflix', color: '#E50914' },
  prime: { id: 9, name: 'Prime Video', color: '#00A8E1' },
  max: { id: 1899, name: 'Max', color: '#002BE7' },
  disney: { id: 337, name: 'Disney+', color: '#113CCF' },
  apple: { id: 350, name: 'Apple TV', color: '#A0A0A0' },
  paramount: { id: 531, name: 'Paramount', color: '#0064FF' },
} as const;

export type PlatformKey = keyof typeof PLATFORM_PROVIDERS;

export const platformMovies = (providerId: number, p = 1) =>
  tmdb<{ results: MovieResult[]; page: number; total_pages: number }>(
    `/discover/movie?watch_region=US&with_watch_providers=${providerId}&sort_by=popularity.desc&page=${p}`
  );

export const platformTV = (providerId: number, p = 1) =>
  tmdb<{ results: TVResult[]; page: number; total_pages: number }>(
    `/discover/tv?watch_region=US&with_watch_providers=${providerId}&sort_by=popularity.desc&page=${p}`
  );

export const platformTrending = (providerId: number) =>
  tmdb<{ results: MovieResult[] }>(
    `/discover/movie?watch_region=US&with_watch_providers=${providerId}&sort_by=popularity.desc&page=1`
  );

export const platformTopRatedMovies = (providerId: number, p = 1) =>
  tmdb<{ results: MovieResult[] }>(
    `/discover/movie?watch_region=US&with_watch_providers=${providerId}&sort_by=vote_average.desc&vote_count.gte=200&page=${p}`
  );

export const platformTopRatedTV = (providerId: number, p = 1) =>
  tmdb<{ results: TVResult[] }>(
    `/discover/tv?watch_region=US&with_watch_providers=${providerId}&sort_by=vote_average.desc&vote_count.gte=200&page=${p}`
  );

export const platformNewMovies = (providerId: number, p = 1) =>
  tmdb<{ results: MovieResult[] }>(
    `/discover/movie?watch_region=US&with_watch_providers=${providerId}&sort_by=release_date.desc&vote_count.gte=10&page=${p}`
  );

export const platformNewTV = (providerId: number, p = 1) =>
  tmdb<{ results: TVResult[] }>(
    `/discover/tv?watch_region=US&with_watch_providers=${providerId}&sort_by=first_air_date.desc&vote_count.gte=10&page=${p}`
  );
