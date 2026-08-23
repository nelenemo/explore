# Explore Nepal

**Project:** `foneloan_project_1`

Explore Nepal is a small iOS-first travel discovery app built with **React Native, Expo (SDK 58) and TypeScript**. It is developed on Windows and tested in the browser with **Expo Web**. The product target is still a native iPhone app.

| Feature | What it does |
| --- | --- |
| **Home** | Branding, a search box (sends you to Explore with the query), a featured carousel and popular destinations |
| **Explore** | Every destination in a responsive grid, with search by name, category filters (Mountains, Nature, Culture, Adventure) and an empty state |
| **Destination Details** | Photo, name, location, category and description, a **View on Map** button and a **Save** (favorite) toggle |
| **Map** | Interactive map with the destination marker and popup, plus an optional **Show my location** button with permission and error handling |
| **Favorites** | Saved destinations, which you can remove. They are stored with AsyncStorage, so they survive restarts and browser reloads |

The app uses six local destinations: Pokhara, Kathmandu, Chitwan National Park, Lo Manthang (Mustang), Lumbini and Nagarkot. Their coordinates come from Wikipedia, and the photos come from Wikimedia Commons (see [CREDITS.md](CREDITS.md)). There is no backend, login, booking or payment.

---

## Requirements

- **Node.js 22.13+ or 24.3+** (required by Expo SDK 58 / React Native 0.88; developed and tested with Node 22.21 and npm 10.9). Check with `node -v`.
- Google Chrome or Microsoft Edge
- Git
- No Mac, Xcode, simulator or API keys are needed for web development.

## Setup and run (Windows PowerShell)

```powershell
git clone git@github.com:nelenemo/explore.git
cd explore
npm install
npm run web          # same as: npx expo start --web --port 2025
```

Then open **http://localhost:2025** in Chrome or Edge.

You can also run `npx expo start --web`. That uses Expo's default port, 8081, if it is free.

**Stop the server:** press `Ctrl + C` in the terminal that is running Expo.

**Restart with a clean bundler cache:**

```powershell
npx expo start --web --port 2025 --clear
```

To get the iPhone layout in a desktop browser, open DevTools (`F12`), toggle the device toolbar (`Ctrl + Shift + M`) and pick an iPhone preset.

## Tests and checks

```powershell
npm test              # Jest (jest-expo preset): 27 tests
npm run typecheck     # TypeScript, strict mode
npx expo-doctor       # Expo dependency/config health check
npx expo export --platform web   # production web build into .\dist
```

| Test file | What it covers |
| --- | --- |
| `__tests__/filterDestinations.test.ts` | Search: case-insensitive, partial and trimmed matches, category filter, combined filters, no matches |
| `__tests__/destinations.test.ts` | Data integrity: six destinations, unique ids, complete fields, coordinates inside Nepal, every category used |
| `__tests__/FavoritesContext.test.tsx` | Toggle and remove, loading persisted data, saving changes, corrupted storage, read and write failures, use outside the provider |

## Common startup problems

| Problem | Fix |
| --- | --- |
| `Port 2025 is being used by another process` | Stop the other Expo process (`Ctrl + C` in its terminal) or run `npx expo start --web --port 2026`. |
| Changes don't show up, or the bundle is stale | `npx expo start --web --port 2025 --clear`, then hard-refresh with `Ctrl + F5`. |
| Package version mismatch warnings | `npx expo install --check` (or `--fix`). Always add packages with `npx expo install <pkg>`. |
| `npm install` fails after switching branches | Delete `node_modules` (`Remove-Item -Recurse -Force node_modules`) and run `npm ci`. |
| PowerShell blocks `npx` scripts | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use Command Prompt. |
| Map is grey or shows "Some map tiles could not be loaded" | The web map needs internet access to reach `tile.openstreetmap.org`. Check your connection or proxy. |

`npm audit` reports moderate advisories in `glob` and `minimatch`. They come only from dev and test tooling (Jest) and are not part of the app bundle.

---

## Architecture

```text
App.tsx                         SafeAreaProvider -> FavoritesProvider -> NavigationContainer
src/
  navigation/                   RootNavigator (native stack) + TabNavigator (Home/Explore/Favorites)
  screens/                      HomeScreen, ExploreScreen, DestinationDetailsScreen, MapScreen, FavoritesScreen
  components/                   DestinationCard, SearchBar, CategoryChips, EmptyState, FavoriteButton, Screen
  components/map/               DestinationMap.ios.tsx | DestinationMap.web.tsx | DestinationMap.tsx (fallback)
  context/FavoritesContext.tsx  favorites state + AsyncStorage persistence
  hooks/                        useFavorites, useUserLocation (permission only on demand)
  data/destinations.ts          typed static data (single source of truth)
  types/                        Destination, Category, typed navigation params
  constants/theme.ts            colors, spacing, radius, typography, touch-target size
  utils/filterDestinations.ts   pure search + category filtering
assets/images/                  bundled destination photos
```

- **Navigation:** React Navigation 7. There are bottom tabs for Home, Explore and Favorites, and a native stack for Details and Map. Route params are typed (`{ destinationId: string }`).
- **Platform-specific map:** Metro chooses the file by extension.
  - `DestinationMap.ios.tsx` uses `react-native-maps` with Apple Maps. No API key is needed.
  - `DestinationMap.web.tsx` uses Leaflet 1.9 with OpenStreetMap tiles. No API key is needed, and the map really is interactive (pan, zoom, marker popup).
  - `DestinationMap.tsx` is a graceful fallback for other platforms, and it is the module TypeScript resolves.
- **Location:** `expo-location`. Permission is requested **only** when the user taps "Show my location".
  - If permission is denied, the user sees a dismissible message (with an **Open Settings** link on iOS), and the destination map keeps working.
  - Timeouts and errors are reported the same way.
- **Persistence:** AsyncStorage, which uses `localStorage` on web, stores favorite ids under `@explore-nepal/favorite-ids`.
  - A failed or corrupted read is reported and never overwrites the saved data.
  - A failed write keeps the change in memory and shows a warning.

## Platform status: what has and hasn't been verified

Everything below was tested **in Chrome on Windows via Expo Web**, using automated headless-Chrome runs and screenshots at 320 px, 390 px and 1280 px wide:

- Navigation between all tabs and stack screens, and back navigation
- Search, category filters and the empty state
- Details for each destination
- Adding and removing favorites, syncing between screens, and persistence after reload
- The web map: tiles, marker, popup and zoom
- Location granted (with an emulated position) and denied
- The tile-failure banner

**Not verified, because no Mac, Xcode or iPhone was available.** Browser testing does **not** prove the app works on an iPhone. These items still need checking on macOS/Xcode or a real device:

- [ ] The native build: `npx expo run:ios` on a Mac, or `npx eas-cli@latest build -p ios` in the cloud. `react-native-maps` and `expo-location` include native code, so they need a development build; Expo Go may not include them.
- [ ] Apple Maps rendering, the marker callout opening automatically, and `fitToCoordinates` when the user's location is shown (`DestinationMap.ios.tsx`)
- [ ] The iOS location permission prompt text (`app.json` → `expo-location` plugin), the denied flow, and the **Open Settings** link
- [ ] Safe areas on notched and Dynamic Island iPhones, the native tab bar height, and native-stack header and back-swipe behaviour
- [ ] Haptics, fonts and scrolling feel on a real device

The iOS JavaScript bundle does compile (`npx expo export --platform ios`), but that says nothing about runtime behaviour.

Android is not a target. On Android, `react-native-maps` would need a Google Maps API key, which would go in `app.json` through an environment variable and never be committed.

## Git history and simulated commit dates

Commits are small Conventional Commits (`feat:`, `fix:`, `chore:`, `style:`, `test:`, `docs:`, `assets:`). By the owner's request, the commit dates in this repository are **simulated**: they were set to March–August 2026 with `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`. They do **not** show when the work was actually done. See [docs/GIT_DATE_EXPERIMENT.md](docs/GIT_DATE_EXPERIMENT.md).
