# 🏔️ Explore Nepal

**A travel discovery app for Nepal, built with React Native, Expo and TypeScript.**

Browse Nepal's best-known destinations, search and filter them, read about each place, see it on an interactive map, and save your favorites. The app is designed as an **iPhone app**, and you can run it on any Windows, macOS or Linux computer in **Chrome or Edge** through Expo Web. No phone, Mac or API keys are needed.

<p align="center">
  <img src="docs/images/guide/01-home.png" width="200" alt="Home screen">
  <img src="docs/images/guide/05-explore-all.png" width="200" alt="Explore screen">
  <img src="docs/images/guide/09-details-saved.png" width="200" alt="Destination details">
  <img src="docs/images/guide/10-map.png" width="200" alt="Map screen">
</p>

| | |
| --- | --- |
| **Project name** | `foneloan_project_1` |
| **Platform** | iOS-first React Native app, run and tested in the browser with Expo Web |
| **Tech** | React Native 0.88 · Expo SDK 58 · TypeScript · React Navigation · Leaflet / react-native-maps · AsyncStorage |
| **Data** | Six real destinations stored locally in the app: Pokhara, Kathmandu, Chitwan National Park, Lo Manthang (Mustang), Lumbini, Nagarkot |
| **Backend / login** | None. It runs entirely on your machine. |

> 📘 **Want screenshots for every step?** See **[docs/HOW_TO_RUN.md](docs/HOW_TO_RUN.md)**. It covers everything from opening the project in VS Code or IntelliJ to using each feature.

---

## ✨ Features

### 1. Home: discover destinations
<img src="docs/images/guide/01-home.png" width="230" align="right" alt="Home screen">

The Home screen is the starting point. It shows a welcome header and a search box. Type a place and press **Enter** to jump to Explore with your search applied.

- **Featured**: a sideways-scrolling row of large photo cards (Pokhara, Kathmandu, Chitwan).
- **Popular destinations**: a list of the other places, plus a **See all** link.
- Tap any card to open that destination's details.

<br clear="right">

### 2. Explore: search and filter
<img src="docs/images/guide/06-explore-filter-culture.png" width="230" align="right" alt="Explore filtered by Culture">

Shows every destination in a two-column photo grid.

- **Search by name** as you type. Matching ignores upper/lower case and works on partial names (`kath` → Kathmandu).
- **Filter by category** with the chips: *All · Mountains · Nature · Culture · Adventure*.
- Search and filters work together, and the result count updates live.
- When nothing matches, you'll see **No destinations found** and a **Clear filters** button.

<br clear="right">

### 3. Destination details
<img src="docs/images/guide/08-details.png" width="230" align="right" alt="Destination details">

A full page for each place:

- A large photo, a category badge, the name, the location and an **About** description.
- **View on Map** opens the destination on the map.
- **♡ Save / ♥ Saved** adds the place to Favorites or removes it.
- The **←** button in the header goes back.

<br clear="right">

### 4. Interactive map
<img src="docs/images/guide/11-map-my-location.png" width="230" align="right" alt="Map with user location">

Shows the destination on a real, interactive map.

- **Pan and zoom** with the mouse, a trackpad or the **+ / −** buttons.
- A **green pin** marks the destination. Tap it to see the name and province.
- **Show my location** asks the browser for permission *only when you tap it*. If you allow it, a blue dot shows where you are and the map zooms to fit both points.
- If you **deny** permission, or the map can't load, a clear message appears and the destination map keeps working.
- In the browser the map uses OpenStreetMap. On iPhone it uses Apple Maps. Neither needs an API key.

<br clear="right">

### 5. Favorites
<img src="docs/images/guide/12-favorites.png" width="230" align="right" alt="Favorites list">

Your saved places in one list.

- Tap a card to open its details. Tap **♥** to remove it.
- Favorites are **saved on your device**: they are still there after you reload the page or restart the app.
- With nothing saved, you'll see a friendly empty state and an **Explore destinations** button.

<br clear="right">

---

## 🧰 What you need

| Tool | Version | Get it | Check it |
| --- | --- | --- | --- |
| **Node.js** (includes npm) | **22.13 or newer** (22 LTS recommended) or 24.3+ | <https://nodejs.org> | `node -v` → `v22.x.x` |
| **Git** | any recent version | <https://git-scm.com> | `git --version` |
| **Browser** | Chrome or Edge | — | — |
| **Code editor** (optional) | VS Code or IntelliJ IDEA / WebStorm | <https://code.visualstudio.com> | — |

You do **not** need a Mac, Xcode, an iPhone, Android Studio, a database or any API keys. Map tiles load from the internet, so you need to be online.

---

## 🚀 Quick start

```powershell
# 1. Get the code
git clone https://github.com/nelenemo/explore.git      # or: git clone git@github.com:nelenemo/explore.git
cd explore

# 2. Install packages (first time only, about 1–3 minutes)
npm install

# 3. Start the app
npm run web
```

When the terminal shows `Waiting on http://localhost:2025`, open **<http://localhost:2025>** in Chrome or Edge.

| Want to… | Do this |
| --- | --- |
| See it as an iPhone | Press `F12`, then `Ctrl + Shift + M`, and pick an **iPhone** preset in the toolbar |
| Stop the app | Press `Ctrl + C` in the terminal that's running it |
| Restart it | `npm run web` |
| Restart with a clean cache | `npx expo start --web --port 2025 --clear` |
| Get the latest code | `git pull`, then `npm install` |

### Try it in 2 minutes

1. On **Home**, tap **Pokhara** → **Save** → **View on Map** → tap the pin → **Show my location**.
2. Go back to the **Explore** tab → tap **Culture** → open **Lumbini** → **Save**.
3. Open the **Favorites** tab. Both places are listed. Press **F5** and they're still there.

---

## 🧪 Tests and checks

```powershell
npm test             # 27 automated tests (Jest)
npm run typecheck    # TypeScript check: no output means no errors
npx expo-doctor      # Expo project health check
```

| Test file | What it checks |
| --- | --- |
| `__tests__/filterDestinations.test.ts` | Search: upper/lower case, partial and trimmed matches, category filter, combined filters, no results |
| `__tests__/destinations.test.ts` | The six destinations have complete data, unique ids and real coordinates inside Nepal, and every category is used |
| `__tests__/FavoritesContext.test.tsx` | Add and remove favorites, saving and loading them, and recovering from corrupted or failed storage |

---

## 🛠️ Troubleshooting

| Problem | Fix |
| --- | --- |
| `'node' is not recognized` | Install Node.js 22 LTS, then close and reopen your terminal or editor |
| `running scripts is disabled on this system` (PowerShell) | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use Command Prompt |
| `Port 2025 is being used by another process` | Another copy is already running. Stop it with `Ctrl + C`, or run `npx expo start --web --port 2026` |
| Blank page, or old version showing | Hard-refresh with `Ctrl + F5`. If that doesn't help, restart with `--clear` |
| Map is grey / "Some map tiles could not be loaded" | Check your internet connection. Tiles come from openstreetmap.org |
| `npm install` fails | Delete the `node_modules` folder, then run `npm ci` |

`npm audit` reports a few *moderate* advisories. They are only in test tooling (Jest), not in the app.

---

## 📁 Project structure

```text
explore/
├── App.tsx                       App entry: safe area → favorites state → navigation
├── app.json                      Expo / iOS config (name, bundle id, location permission text)
├── assets/images/                Destination photos (credits in CREDITS.md)
├── src/
│   ├── screens/                  Home, Explore, DestinationDetails, Map, Favorites
│   ├── components/               DestinationCard, SearchBar, CategoryChips, EmptyState, FavoriteButton, Screen
│   │   └── map/                  DestinationMap.ios.tsx (Apple Maps) · .web.tsx (Leaflet) · .tsx (fallback)
│   ├── navigation/               Bottom tabs (Home / Explore / Favorites) + stack (Details, Map)
│   ├── context/                  FavoritesContext: favorites state saved with AsyncStorage
│   ├── hooks/                    useFavorites, useUserLocation (asks permission only on demand)
│   ├── data/destinations.ts      The six destinations (single source of truth)
│   ├── types/                    Destination, Category and typed navigation params
│   ├── constants/theme.ts        Colors, spacing, typography
│   └── utils/                    filterDestinations (search + category)
├── __tests__/                    Jest tests
└── docs/                         How-to-run guide, screenshots, git date notes
```

### How it works

- **Navigation:** React Navigation 7. There are bottom tabs for Home, Explore and Favorites, and a native stack for Details and Map. The selected destination is passed as a typed `destinationId` parameter.
- **Map per platform:** the bundler picks the right file for each platform.
  - `DestinationMap.ios.tsx` uses `react-native-maps` with Apple Maps.
  - `DestinationMap.web.tsx` uses Leaflet with OpenStreetMap.
- **Location:** `expo-location`. Permission is requested only when the user taps **Show my location**. Denied permission, timeouts and errors all show a message without breaking the map.
- **Favorites storage:** AsyncStorage, which uses the browser's `localStorage` on web, stores the favorite ids. Corrupted or unreadable data is reported and never overwrites what was saved.

---

## 📱 Platform status

Everything in this README has been **tested in Chrome on Windows** (Expo Web): navigation, search, filters, details, favorites and persistence, the interactive map, location allowed and denied, and map-error handling, at phone, small-phone and desktop widths.

The app is built for **iPhone**, but it **has not yet been run on a real iPhone or in Xcode**. That needs a Mac, or a cloud build with `npx eas-cli@latest build -p ios`. These still need checking on iOS:

- [ ] Native build (`react-native-maps` and `expo-location` need a development build, not Expo Go)
- [ ] Apple Maps marker and callout, and zooming to fit the user's location
- [ ] The iOS location permission prompt and the **Open Settings** link
- [ ] Safe areas on notch and Dynamic Island iPhones, and native header and back-swipe behaviour

Android is not a target. It would need a Google Maps API key, which must never be committed.

