# Gamified DSA: Android app (`/mobile`)

A native Android app (React Native + Expo + TypeScript) for the Gamified DSA platform. It is **not** a WebView: every screen, puzzle and navigation is native. It talks to the same Express API as the website, so accounts, XP, streaks and the leaderboard are shared between web and phone.

## What it does

| Area | Details |
|---|---|
| Auth | Sign up, sign in, forgot/reset password (emailed 6-digit code), sign out, delete account. Login is kept in the Android Keystore (`expo-secure-store`). |
| Home | Level + XP bar, streak, topics done, 7-day activity, "Up next". |
| Course | The 10 topics in order. Locked topics stay locked until the previous one is finished (the **server** enforces this too). |
| Levels | Intro, quiz, puzzle and summary stages with hearts (5; wrong answers cost one; 0 = restart). |
| Puzzles | 10 native puzzle types: index tap, ordering, linear search, binary search, bubble sort, selection sort, hash buckets, stack/queue, linked list, binary search tree, graph (BFS). Interaction is tap based (no drag and drop). |
| Practice | Extra challenges loaded from the Strapi CMS (needs `EXPO_PUBLIC_STRAPI_URL`; otherwise shown as unavailable). |
| Leaderboard | Top 10 by XP, your row highlighted, pull to refresh. |
| Profile | Stats, 7 achievements with real progress, light/dark/system theme, change username. |

## How XP stays honest

The app never sends an XP amount. After a level it calls `POST /api/game/progress` with only `{ levelId, mode }`. The server checks the level is unlocked, decides the XP, applies the practice cooldown and never pays a replay twice. The app shows the numbers the server sends back. Achievements are computed from those server values.

## Architecture

```
mobile/
  app/                  expo-router screens (file based navigation)
    (auth)/             login, signup, forgot-password   (only when signed out)
    (tabs)/             home, course, practice, leaderboard, profile
    level/[topic].tsx   story level player
    challenge/[topic]   practice (CMS) player
  src/
    api/                axios client, endpoints, secure token storage
    auth/               AuthContext (boot, login, logout, 401 handling)
    game/               puzzleLogic.ts (pure rules), achievements, validation
    components/         UI primitives and game components (one file per puzzle)
    shared/             GENERATED copy of the website's level data/rules
    theme/ hooks/ cms/ config.ts
  scripts/syncShared.mjs
```

**Shared code.** The level content and rules (`client/src/lib/levels`, `curriculum`, `puzzleKind`, `bfs`, `xp`, `types/game`) are copied into `mobile/src/shared` by `npm run sync`. Files carry a "GENERATED" header. CI runs `npm run sync:check`, so web and mobile cannot silently drift apart. The puzzle *rules* are plain functions in `src/game/puzzleLogic.ts` (unit tested); components only render.

**Auth.** The server already accepted `Authorization: Bearer`. The only server change: when a request has header `X-Client: mobile`, login/signup return the token in the JSON body and set no cookie. Browsers never receive the token in the body.

## Setup

Requirements: Node 22+, npm, the Express server running and reachable.

```bash
cd mobile
cp .env.example .env        # then edit EXPO_PUBLIC_API_URL
npm install
npm start                   # then press "a" for an Android emulator, or scan the QR with Expo Go
```

| Where the server runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Android emulator, server on your computer | `http://10.0.2.2:5000` (default) |
| Phone on the same Wi-Fi | `http://<your-computer-LAN-IP>:5000` |
| Deployed | `https://your-api.example.com` |

Start the server with `cd server && npm install && npm start` (see the root README for its own `.env`).

## Build an installable APK

**Option A: GitHub Actions (no Expo account).**
1. Repo > Settings > Secrets and variables > Actions > **Variables** > add `MOBILE_API_URL` (your public **https** API URL). Optionally `MOBILE_STRAPI_URL`.
2. Actions > **Build Android APK** > Run workflow.
3. Download the `gamified-dsa-apk` artifact, unzip, copy the `.apk` to your phone and open it (allow "install unknown apps").

**Option B: EAS Build.** `npm i -g eas-cli && eas login && eas build -p android --profile preview` (builds an APK; needs a free Expo account). Set the env vars in `eas.json` or with `eas env`.

**Option C: locally.** Needs JDK 17 and the Android SDK: `npx expo prebuild --platform android && cd android && ./gradlew assembleRelease`. The APK is in `android/app/build/outputs/apk/release/`.

Notes: release builds block plain `http://` on Android 9+, so a built APK needs an **https** API URL. `EXPO_PUBLIC_*` values are baked in at build time and are visible inside the app, so never put secrets in them. The APK is signed with Expo's default debug key: fine for demos and sideloading, not for the Play Store (use EAS with your own keystore for that).

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | yes for real use | Express API origin (no trailing slash, no `/api`). Default `http://10.0.2.2:5000`. |
| `EXPO_PUBLIC_STRAPI_URL` | no | Strapi origin for Practice. Empty = Practice shows as unavailable. |
| `MOBILE_API_URL`, `MOBILE_STRAPI_URL` | CI only | GitHub repository *variables* that feed the two above in the APK workflow. |

No secrets are used by the app.

## New dependencies (all in `mobile/package.json`)

Runtime: `expo ~58.1.5`, `expo-router ~58.1.2` (navigation), `react 19.3`, `react-native 0.88.2`, `react-native-screens`, `react-native-safe-area-context`, `expo-secure-store` (token in Keystore), `@react-native-async-storage/async-storage` (theme choice; token on web previews), `react-native-svg` (tree/graph edges), `axios` (HTTP), `expo-status-bar`, `expo-constants`, `expo-linking`, `expo-system-ui`, `expo-splash-screen`, `expo-font`, `@expo/vector-icons` (tab icons), `@expo/metro-runtime`, `react-dom` + `react-native-web` (browser preview and screenshots only).
Dev: `typescript ~5.9.3`, `@types/react`, `jest 30`, `jest-expo ~58`, `@testing-library/react-native 14`, `react-test-renderer`, `@types/jest`.
Versions were taken from Expo SDK 58's `bundledNativeModules.json`.

## Scripts

`npm start` · `npm run android` · `npm test` · `npm run typecheck` · `npm run sync` · `npm run sync:check`

## Limitations

See [docs/MOBILE_CHANGELOG.md](../docs/MOBILE_CHANGELOG.md) and [docs/MOBILE_TESTING_REPORT.md](../docs/MOBILE_TESTING_REPORT.md).
