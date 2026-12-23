# Mobile testing report

Only things that were actually run are listed as passing.

| Check | Command | Result |
|---|---|---|
| Server tests (includes 2 new mobile-login tests) | `cd server && npm test` | 55 / 55 pass |
| Mobile unit + component tests | `cd mobile && npm test` | 46 / 46 pass (puzzle rules for all puzzle types, achievements, level data vs server XP table, validators, shared-file sync, LevelPlayer hearts/stage flow/one-time progress save) |
| Type-check | `npx tsc --noEmit` | clean |
| Shared content in sync | `npm run sync:check` | in sync |
| Android bundle compiles | `npx expo export --platform android` | succeeds (Hermes bytecode, ~3.4 MB) |
| Release APK build | `Build Android APK` workflow, dry run on PR #2 (GitHub runner, placeholder API URL) | succeeds, APK uploaded as artifact |
| UI smoke test in a browser build (390x844) | react-native-web export + Playwright | sign-in, Home, Course, a level (intro, binary-search puzzle, quiz, summary) ran with no console errors. **Against a small mock API with the real response shapes, not the real server** (no MongoDB in the sandbox). |

## Not verified yet (be honest in interviews)
- Installing and launching the APK. The build succeeded in CI, but the dry-run APK points at a placeholder URL. Build one with your real `MOBILE_API_URL` and install it on a phone.
- A real phone/emulator run, and the app against the real server + MongoDB end to end.
- Puzzle screens other than the ones in the smoke test were verified by unit tests and the bundle compiling, not visually.
- No accessibility audit beyond labels on interactive elements.
