# Mobile changelog

## 1.0.0: Android app (`/mobile`)

**Added**
- Expo (SDK 58) + React Native + TypeScript app with expo-router navigation, protected routes (signed in / signed out) and a "server unreachable" retry screen.
- Auth: login, signup, forgot/reset password, sign out, delete account; token in the Android Keystore; automatic sign-out when the server returns 401.
- Home dashboard, Course map (locked/unlocked/completed), level player with hearts, quiz and summary stages.
- 10 native puzzle components (tap based) backed by unit-tested pure rules in `src/game/puzzleLogic.ts`.
- Leaderboard, Profile (stats, 7 achievements with progress, theme, rename, delete account), Practice mode from Strapi.
- Shared game content with the website through `scripts/syncShared.mjs`, plus `sync:check` in CI.
- GitHub Actions: mobile CI job (sync check, type-check, tests, Android bundle) and a "Build Android APK" workflow. `eas.json` for EAS builds.

**Changed (server)**
- `authController.sendTokenResponse`: requests with `X-Client: mobile` get the JWT in the response body and no cookie. Browser behaviour is unchanged. Two tests added (55 server tests total).

**Not changed:** `/client`, `/cms`, all other server routes, models and game rules.

## Features from the brief that are NOT built (and why)
Bookmarks/revision, daily/weekly challenges, topic-wise percentages and weak-topic analysis, push notifications, offline mode, admin dashboard, Google sign-in. They need new server models/endpoints; the brief asked for fewer, properly finished features. Beginner/intermediate/advanced paths and per-level "problems solved by difficulty" do not exist in the data, so they were not invented.

## Known limitations
- Puzzles use taps and arrow buttons, not drag and drop.
- Practice needs a deployed Strapi (`EXPO_PUBLIC_STRAPI_URL`).
- No Google sign-in on mobile (email/password only).
- Release APK needs an https API URL; it is signed with Expo's default key.
- The APK build was proven in CI (dry run); installing it on a device is still to be done (see testing report).
