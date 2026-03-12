# EnjoyTV

**Watch Everything. Enjoy Anywhere.**

A Netflix-style streaming app built with React Native, Expo, and TypeScript. EnjoyTV aggregates content from TMDB and streams through 8+ embed sources with automatic failover, ad blocking, and progress tracking.

---

## Architecture Overview

EnjoyTV's architecture is inspired by production-grade media players and streaming platforms:

- **Jellyfin (iOS/Android)** — Player state machine, proxy pattern, progress reporting, error recovery
- **Streamlink** — Session management, plugin-per-source architecture, User-Agent handling, ad filtering
- **Stremio** — Catalog/Meta/Stream separation, stream handler contract, cache TTL strategy, binge group autoplay

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Routing | Expo Router (file-based) |
| Language | TypeScript (strict, zero `any`) |
| Data Fetching | @tanstack/react-query |
| Persistence | @react-native-async-storage/async-storage |
| Video Player | react-native-webview (embed proxy) |
| Lists | @shopify/flash-list |
| UI Effects | expo-linear-gradient, expo-blur |
| Orientation | expo-screen-orientation |
| Icons | lucide-react-native |
| Animations | React Native Animated API |

---

## Design System

### Colors

| Token | Hex | Usage |
|---|---|---|
| `background` | `#0D0D0D` | App background (always dark, zero white) |
| `card` | `#1A1A1A` | Card surfaces |
| `surface` | `#242424` | Elevated surfaces, inputs |
| `border` | `#2A2A2A` | Subtle borders |
| `red` | `#E50914` | Primary accent, CTAs, brand |
| `purple` | `#9B59B6` | Anime section accent |
| `gold` | `#FFD700` | Ratings |
| `green` | `#00E676` | Active/success states |
| `blue` | `#3498DB` | HD quality badge |
| `gray` | `#A0A0A0` | Secondary text |
| `grayDark` | `#555555` | Disabled/tertiary text |

### Typography

| Token | Size | Usage |
|---|---|---|
| `logo` | 26px | App logo |
| `pageTitle` | 24px | Screen titles |
| `section` | 17px | Section headers |
| `body` | 13px | Body text |
| `card` | 12px | Card titles |
| `caption` | 10px | Captions, metadata |
| `badge` | 9px | Quality/status badges |

### Spacing & Radius

- Spacing: `xs=4` `sm=8` `md=16` `lg=24` `xl=32`
- Radius: `sm=6` `md=12` `lg=16` `xl=20` `full=999`

---

## Project Structure

```
app/
  _layout.tsx              Root layout (Stack navigator)
  (tabs)/
    _layout.tsx            Bottom tab bar (6 tabs)
    index.tsx              Home — trending movies, hero banner
    search.tsx             Search & Discover — multi search, genre chips
    tv-shows.tsx           TV Shows — popular, top rated, airing
    anime.tsx              Anime — JP animation (purple accent)
    watchlist.tsx          Watchlist — saved movies & TV shows
    profile.tsx            Profile — settings, history, stats
  movie/
    [id].tsx               Movie detail — cast, trailers, similar
  tv/
    [id].tsx               TV detail — seasons, episodes, cast
  genre/
    [id].tsx               Genre browse — filtered content grid
  player.tsx               Full-screen video player (no tabs/header)

components/
  HeroBanner.tsx           Auto-rotating backdrop carousel (5s interval)
  MediaCard.tsx            Content card with poster, rating, quality badge
  SectionRow.tsx           Horizontal scrolling content row
  ShimmerCard.tsx          Animated loading skeleton
  GenreChip.tsx            36px text-only pill (never a poster card)
  WatchlistButton.tsx      Add/remove from watchlist toggle
  SplashIntro.tsx          Animated splash/intro screen
  ErrorState.tsx           Error display with retry action
  EmptyState.tsx           Empty state with icon and message

services/
  tmdb.ts                  Central TMDB API (single fetch function, Bearer token in one place)
  streamSources.ts         Stream source builder + in-memory cache (Stremio pattern)
  storage.ts               AsyncStorage helpers (watchlist, history, progress, settings)

constants/
  theme.ts                 Design tokens (colors, fonts, spacing, radius)
  servers.ts               8 movie + 8 TV embed servers, ad block patterns, JS injection
  colors.ts                Additional color constants

hooks/
  useLayout.ts             Responsive breakpoints (phone/tablet/TV)
```

---

## Streaming Architecture

### Multi-Source Failover (8 Servers)

Each content type (movie/TV) has 8 independent embed sources ranked by quality:

| Index | Server | Quality | Role |
|---|---|---|---|
| 0 | VidSrc CC | Best | Primary recommended |
| 1 | VidSrc XYZ | 1080p | Fast alternative |
| 2 | VidSrc TO | 1080p | Reliable mirror |
| 3 | VidSrc ME | 1080p | Secondary mirror |
| 4 | MoviesAPI | 720p | Alternative provider |
| 5 | MultiEmbed | 720p | Backup |
| 6 | 2Embed | SD | Fallback |
| 7 | Videasy | SD | Last resort |

### Player State Machine

Derived from Jellyfin's PlaybackController:

```
IDLE --> LOADING --> PLAYING
             |
         (6s timeout or error)
             |
         LOADING (next server)
             | (all 8 failed)
         ALL_FAILED
```

### Crash-Safe Rules

1. **key prop** — `<WebView key={serverIndex}>` forces full remount on server switch
2. **Timers in useRef** — All timeouts stored in refs, cleared before setting new ones
3. **isMounted guard** — Check before every setState in async/timeout callbacks
4. **Source picker order** — Close sheet first, wait 100ms, then switch server
5. **AppState listener** — Pause timer on background, resume on foreground
6. **Ad filter try-catch** — `onShouldStartLoadWithRequest` checks ALLOWED first, BLOCKED second

### Ad Protection (3-Layer)

1. **URL Filter** (`onShouldStartLoadWithRequest`) — Allowlist-first pattern matching against 30+ ad domains
2. **JS Injection** (`injectedJavaScript`) — Blocks `window.open`, popups, overlays, click-jacking, meta refresh, high z-index elements
3. **DOM Cleaner** — MutationObserver + 500ms interval removes ad elements, transparent overlays, and popup triggers

---

## TMDB API Integration

All API calls route through a single `tmdb()` function with:
- Bearer token set in ONE place
- In-memory cache with 10-minute TTL
- Image URL helpers: `img.poster()`, `img.backdrop()`, `img.cast()`, `img.episode()`

### Endpoints

| Category | Functions |
|---|---|
| Movies | `trending`, `popular`, `topRated`, `nowPlaying`, `upcoming`, `details`, `byGenre`, `genres` |
| TV | `trending`, `popular`, `topRated`, `airing`, `onTheAir`, `details`, `season`, `byGenre`, `genres` |
| Anime | `popular`, `topRated`, `movies` (JP origin + animation genre) |
| Search | `searchAll` (multi-type search) |

---

## Data Persistence

### AsyncStorage Keys

| Key | Type | Description |
|---|---|---|
| `enjoytv_watchlist` | `WatchlistItem[]` | Saved movies & TV shows |
| `enjoytv_history` | `HistoryItem[]` | Last 20 watched items |
| `enjoytv_settings` | `AppSettings` | Default server, quality, autoplay |
| `enjoytv_last_server` | `number` | Last working server index (0-7) |
| `progress_movie_{id}` | `ProgressItem` | Movie playback progress |
| `progress_tv_{id}` | `ProgressItem` | TV show playback progress (season, episode) |

---

## Screen Details

### Home
- Hero banner: Top 5 trending movies, auto-rotates every 5s with crossfade
- Sections: Trending Movies, Popular Movies, Top Rated, Popular Shows, Now Playing, Coming Soon
- Movies and TV are never mixed in the same row

### Search & Discover
- 500ms debounced multi-search
- Genre chips (text-only 36px pills) in horizontal scroll
- Results in responsive grid (3/4/5 columns)

### TV Shows
- Hero banner from popular TV
- Sections: Popular, Top Rated, Airing Today, On Air, Drama, Comedy, Crime

### Anime
- Purple (#9B59B6) accent theme
- Popular anime, top rated, anime movies (JP origin only)

### Movie Detail
- Backdrop with gradient overlay
- Frosted glass info card: poster, title, year, runtime, rating, genres
- Full-width red "Play Now" button with glow
- Watchlist toggle, overview, cast, trailers, similar movies

### TV Detail
- Same as movie detail plus season selector (pill chips)
- Smart play: Resume from progress or start S1E1
- Episode list with thumbnails

### Player
- Full-screen WebView with ad-blocking
- Auto-failover across 8 servers (6s timeout each)
- Source picker bottom sheet
- Loading, playing, and all-failed visual states
- Progress saved every 15 seconds

### Watchlist
- Tabs: Movies | TV Shows
- Grid layout with swipe-to-delete

### Profile
- Avatar, stats, continue watching
- Settings: default server, quality, autoplay

### Genre Browse
- Filter chips: Popular, Top Rated, Newest
- Infinite scroll grid

---

## Responsive Layout

```typescript
// hooks/useLayout.ts
Phone  (< 768px):  3 columns, 110px cards, 340px hero
Tablet (>= 768px): 4 columns, 150px cards, 460px hero
TV:                 5 columns, 200px cards, 580px hero
```

---

## Getting Started

```bash
# Install dependencies
bun install

# Start development server
bun run start

# Start web preview
bun run start-web
```

---

## Non-Negotiable Rules

1. Background always `#0D0D0D` — zero white anywhere
2. Movies and TV never in same list/row
3. GenreChip = 36px text-only pill, never a poster card
4. WebView must have `key={serverIndex}` for remount
5. All timers in `useRef`, never `useState`
6. `isMountedRef` checked before every async setState
7. Source picker: close -> 100ms delay -> switch
8. Ad filter: ALLOWED first, BLOCKED second, wrapped in try-catch
9. Stream cache TTL max 25 minutes
10. Real browser User-Agent on WebView
11. Every TMDB call through central `tmdb()` function
12. Every image has `onError` fallback
13. Every screen has loading shimmer, error retry, empty state

---

*EnjoyTV — Built with Jellyfin + Streamlink + Stremio architecture patterns.*
