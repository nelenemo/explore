# 🏔️ Explore Nepal

**A travel discovery app for Nepal, built with React Native, Expo and TypeScript.**

Browse Nepal's best-known destinations, search and filter them, read about each place, see it on an interactive map, and save your favorites. Create an account to **rate places with stars** and **leave comments**. The app is designed as an **iPhone app**, and you can run it on any Windows, macOS or Linux computer in **Chrome or Edge** through Expo Web. No phone, Mac or API keys are needed.

<p align="center">
  <img src="docs/images/guide/01-home.png" width="200" alt="Home screen">
  <img src="docs/images/guide/05-explore-all.png" width="200" alt="Explore screen">
  <img src="docs/images/guide/22-ratings-and-comments.png" width="200" alt="Ratings and comments">
  <img src="docs/images/guide/10-map.png" width="200" alt="Map screen">
</p>

| | |
| --- | --- |
| **Project name** | `foneloan_project_1` |
| **Platform** | iOS-first React Native app, run and tested in the browser with Expo Web |
| **App tech** | React Native 0.88 · Expo SDK 58 · TypeScript · React Navigation · Leaflet / react-native-maps · AsyncStorage · expo-secure-store |
| **API tech** | Node.js · Express 5 · JSON Web Tokens (JWT) · bcrypt · helmet · rate limiting |
| **Data** | Six real destinations stored in the app: Pokhara, Kathmandu, Chitwan National Park, Lo Manthang (Mustang), Lumbini, Nagarkot. Accounts, ratings and comments are stored by the small API in `server/`. |

---

## ✨ Features

### 1. Home: discover destinations
<img src="docs/images/guide/01-home.png" width="230" align="right" alt="Home screen">

The Home screen is the starting point. It shows a welcome header, an account button and a search box. Type a place and press **Enter** to jump to Explore with your search applied.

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

- A large photo, a category badge, the name, the location, the average star rating and an **About** description.
- **View on Map** opens the destination on the map.
- **♡ Save / ♥ Saved** adds the place to Favorites or removes it.
- **Ratings & comments** sit below the description (see feature 6).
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

### 6. Accounts, star ratings and comments
<img src="docs/images/guide/22-ratings-and-comments.png" width="230" align="right" alt="Ratings and comments below the description">

Anyone can **read** ratings and comments. **Signing in** is needed to add your own.

- **Account:** tap **Sign in** (top right of Home) to sign in or create an account. Your name and email are shown there, with a **Sign out** button. You stay signed in after a reload.
- **Stars:** tap 1 to 5 stars to rate a place. You get one rating per place, and tapping again changes it. The average and the number of ratings are shown on the details page and on the cards.
- **Comments:** write up to 500 characters below the description. Comments are listed newest first, and you can delete your own (it asks you to confirm).
- If the API isn't running, browsing still works and the ratings area shows **Cannot reach the Explore Nepal server** with a **Try again** button.

<br clear="right">

<p align="center">
  <img src="docs/images/guide/20-sign-up.png" width="220" alt="Create account form">
  <img src="docs/images/guide/21-home-signed-in-ratings.png" width="220" alt="Signed in, with ratings on the cards">
</p>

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
```

Then start the **two** parts in **two terminals**:

```powershell
# Terminal 1: the API (accounts, ratings, comments)
npm run server

# Terminal 2: the app
npm run web
```

When Terminal 2 shows `Waiting on http://localhost:2025`, open **<http://localhost:2025>** in Chrome or Edge.

> **Browsing works without the API.** Home, Explore, Details, Map and Favorites don't need it. Only signing in, ratings and comments do.

| Want to… | Do this |
| --- | --- |
| See it as an iPhone | Press `F12`, then `Ctrl + Shift + M`, and pick an **iPhone** preset in the toolbar |
| Stop the app or the API | Press `Ctrl + C` in the terminal that's running it |
| Restart with a clean cache | `npx expo start --web --port 2025 --clear` |
| Get the latest code | `git pull`, then `npm install` |

### Try it in 2 minutes

1. On **Home**, tap **Pokhara** → **Save** → **View on Map** → tap the pin → **Show my location**.
2. Go back to the **Explore** tab → tap **Culture** → open **Lumbini** → **Save**.
3. Open the **Favorites** tab. Both places are listed. Press **F5** and they're still there.
4. On **Home**, tap **Sign in** → **Create an account**. Open **Pokhara**, tap **4 stars**, write a comment and tap **Post**.

### API settings (optional)

The API works with no setup. To change anything, copy `.env.example` to `.env` (it is git-ignored) and edit it. `npm run server` reads it automatically.

| Setting | Default | Notes |
| --- | --- | --- |
| `JWT_SECRET` | random on each start | At least 32 characters. **Required** when `NODE_ENV=production`. Without it, everyone is signed out whenever the server restarts. |
| `JWT_EXPIRES_IN` | `7d` | How long a sign-in lasts |
| `PORT` | `3001` | |
| `HOST` | `127.0.0.1` | Only this computer can reach the API. Don't change it on a shared network such as public Wi-Fi. |
| `CORS_ORIGINS` | `http://localhost:2025,…` | Web addresses allowed to call the API |
| `DATA_FILE` | `server/data/db.json` | Where accounts, ratings and comments are saved (git-ignored) |

The app finds the API at `http://localhost:3001`. To point it somewhere else, set `EXPO_PUBLIC_API_URL` before starting the app.

---

## 🔐 How accounts and security work

- **Passwords** are never stored. The API keeps only a **bcrypt hash**. Passwords must be 8 to 72 bytes long.
- **Sign-in uses a JWT** (signed with HS256, valid for 7 days by default) sent as `Authorization: Bearer <token>`. The API accepts only HS256, so tokens signed with `none` or another algorithm are rejected, and it also checks that the user still exists.
- **Where the token is kept:** in the **iOS Keychain** (expo-secure-store) on iPhone, and in the browser's `localStorage` on web.
- **Protections:** rate limiting on sign-in and on writes, `helmet` security headers, a 10 KB request limit, CORS limited to the app's own addresses, input validation on every endpoint, and the same error for a wrong password and an unknown email.
- **Private by default:** the API listens on `127.0.0.1` only, so other devices on your Wi-Fi or VPN can't reach it.

**Known limits (this is a demo, not production):**

- Data is saved in one JSON file. A real deployment needs a database.
- On web the token sits in `localStorage`, which any script on the page can read. A production web app should use an httpOnly cookie.
- There is no email verification, password reset, refresh token or way to revoke a token before it expires.
- The API uses plain HTTP on your own machine. Put it behind HTTPS before exposing it.

### API endpoints

| Method and path | Needs sign-in | What it does |
| --- | --- | --- |
| `POST /api/auth/register` | no | Create an account and return a token |
| `POST /api/auth/login` | no | Sign in and return a token |
| `GET /api/auth/me` | yes | The signed-in user |
| `GET /api/ratings` | no | Average and count for every destination |
| `GET /api/destinations/:id/rating` | optional | Average, count and your own rating |
| `PUT /api/destinations/:id/rating` | yes | Set your rating (whole number, 1 to 5) |
| `GET /api/destinations/:id/comments` | no | Comments, newest first |
| `POST /api/destinations/:id/comments` | yes | Add a comment (1 to 500 characters) |
| `DELETE /api/comments/:commentId` | yes | Delete your own comment |

---

## 🧪 Tests and checks

```powershell
npm test             # 101 automated tests (Jest)
npm run typecheck    # TypeScript check for the app and the API: no output means no errors
npx expo-doctor      # Expo project health check
```

| Test file | What it checks |
| --- | --- |
| `__tests__/filterDestinations.test.ts` | Search: upper/lower case, partial and trimmed matches, category filter, combined filters, no results |
| `__tests__/destinations.test.ts` | The six destinations have complete data, unique ids and real coordinates inside Nepal, and every category is used |
| `__tests__/FavoritesContext.test.tsx` | Add and remove favorites, saving and loading them, and recovering from corrupted or failed storage |
| `__tests__/AuthContext.test.tsx` | Restoring a saved session, discarding a rejected token, keeping it when the server is unreachable, sign in, register and sign out |
| `__tests__/validateAuthForm.test.ts` | Sign-in and sign-up form rules |
| `__tests__/StarRating.test.tsx` | Full, half and empty stars, accessible labels, tapping a star, and the disabled state |
| `server/__tests__/auth.test.ts` | Register and login, duplicate emails, password rules, forged, expired, wrong-secret and `alg: none` tokens, rate limiting, security headers and CORS |
| `server/__tests__/reviews.test.ts` | One rating per user, averages, rating limits, unknown places, comment rules, and only the author can delete a comment |
| `server/__tests__/store.test.ts` | Data survives a restart, and a corrupted data file is reported instead of wiped |

---

## 🛠️ Troubleshooting

| Problem | Fix |
| --- | --- |
| `'node' is not recognized` | Install Node.js 22 LTS, then close and reopen your terminal or editor |
| `running scripts is disabled on this system` (PowerShell) | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use Command Prompt |
| `Port 2025 is being used by another process` | Another copy is already running. Stop it with `Ctrl + C`, or run `npx expo start --web --port 2026` |
| `Port 3001 is already in use` (API) | Stop the other copy, or set `PORT` in `.env` and set `EXPO_PUBLIC_API_URL` to match |
| "Cannot reach the Explore Nepal server" | The API isn't running. Start it with `npm run server` and tap **Try again** |
| Signed out after restarting the API | Set `JWT_SECRET` in `.env` so tokens stay valid across restarts |
| Blank page, or old version showing | Hard-refresh with `Ctrl + F5`. If that doesn't help, restart with `--clear` |
| Map is grey / "Some map tiles could not be loaded" | Check your internet connection. Tiles come from openstreetmap.org |
| `npm install` fails | Delete the `node_modules` folder, then run `npm ci` |

`npm audit` reports a few *moderate* advisories. They are only in test tooling (Jest), not in the app.

---

## 📁 Project structure

```text
explore/
├── App.tsx                       App entry: safe area → auth → ratings → favorites → navigation
├── app.json                      Expo / iOS config (name, bundle id, location permission text)
├── assets/images/                Destination photos (credits in CREDITS.md)
├── ios/                          Native iPhone project: Swift app delegate + Ruby Podfile (see Platform status)
├── server/                       The API: Express + JWT (config, auth, store, validation, app, tests)
├── src/
│   ├── screens/                  Home, Explore, DestinationDetails, Map, Favorites, Auth
│   ├── components/               DestinationCard, SearchBar, CategoryChips, EmptyState, FavoriteButton,
│   │                             StarRating, ReviewsSection, AccountButton, Screen
│   │   └── map/                  DestinationMap.ios.tsx (Apple Maps) · .web.tsx (Leaflet) · .tsx (fallback)
│   ├── navigation/               Bottom tabs (Home / Explore / Favorites) + stack (Details, Map, Auth)
│   ├── context/                  FavoritesContext, AuthContext (JWT session), RatingsContext
│   ├── services/                 api.ts (HTTP client) and tokenStorage.ts (Keychain / localStorage)
│   ├── hooks/                    useFavorites, useAuth, useUserLocation (asks permission only on demand)
│   ├── data/destinations.ts      The six destinations (single source of truth)
│   ├── types/                    Destination, Category and typed navigation params
│   ├── constants/theme.ts        Colors, spacing, typography
│   └── utils/                    filterDestinations, validateAuthForm
├── __tests__/                    Jest tests for the app
└── docs/                         Screenshots
```

### How it works

- **Navigation:** React Navigation 7. There are bottom tabs for Home, Explore and Favorites, and a native stack for Details, Map and the account screen. The selected destination is passed as a typed `destinationId` parameter.
- **Map per platform:** the bundler picks the right file for each platform.
  - `DestinationMap.ios.tsx` uses `react-native-maps` with Apple Maps.
  - `DestinationMap.web.tsx` uses Leaflet with OpenStreetMap.
- **Location:** `expo-location`. Permission is requested only when the user taps **Show my location**. Denied permission, timeouts and errors all show a message without breaking the map.
- **Favorites storage:** AsyncStorage, which uses the browser's `localStorage` on web, stores the favorite ids. Corrupted or unreadable data is reported and never overwrites what was saved.
- **Session:** on start, the app asks the API whether the saved token is still valid. An expired token is discarded. If the API is simply unreachable, the token is kept for next time.

---

## 📱 Platform status

**Tested in the browser (Expo Web):** navigation, search, filters, details, favorites and persistence, the interactive map, location allowed and denied, map-error handling, and sign-up, sign-in, session restore after reload, star ratings, comments, deleting a comment and sign-out, at phone, small-phone and desktop widths.

**The iOS project:** the `ios/` folder is the native Xcode project that Expo generated (`npx expo prebuild`). It holds the Swift `AppDelegate` and `SceneDelegate`, the `Podfile` (Ruby, for CocoaPods) and your bundle id and location-permission text. It was generated on Windows, so **it has never been opened or built in Xcode**. On a Mac, run `npm install`, then `npx expo run:ios`. After you change `app.json` or add a native package, regenerate it with `npx expo prebuild --platform ios`.

Still needs checking on a real Mac, simulator or iPhone:

- [ ] The native build (`react-native-maps`, `expo-location` and `expo-secure-store` need a development build, not Expo Go)
- [ ] Apple Maps marker and callout, and zooming to fit the user's location
- [ ] The iOS location permission prompt and the **Open Settings** link
- [ ] Safe areas on notch and Dynamic Island iPhones, and native header and back-swipe behaviour
- [ ] Sign-in and the Keychain token on iPhone. A **physical iPhone** can't reach `localhost`, so start the API with `HOST` set to your computer's address and set `EXPO_PUBLIC_API_URL` to match. Only do this on a network you trust.

Android is not a target. It would need a Google Maps API key, which must never be committed.
