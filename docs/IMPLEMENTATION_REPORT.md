# Implementation report

## 1. Original condition
A three-part app: Next.js client, Express + MongoDB API, Strapi CMS. The main screens existed, but several workflows broke partway, the API was open to abuse, and parts of the UI showed invented data.

## 2. and 3. Problems found and fixed

### Round 1 (first audit)
| Severity | Problem | Cause | Fix |
| --- | --- | --- | --- |
| Critical | Anyone could list users, including reset codes | Admin middleware imported but never applied | `router.use(protect, admin)`; secret fields are `select: false` |
| Critical | Unlimited XP | Server trusted `xpEarned` from the browser | Server decides XP, pays each level once, guarded against double requests |
| High | Weak password reset | Plain, guessable, unlimited codes | Secure random, hashed, 5 attempts, rate limited, no account enumeration |
| High | Old screens, confetti and timers leaking between levels | State and timers outlived the page | Cleanup on unmount, keyed stages |
| Medium | Hardcoded admin numbers, streak and settings | Placeholder code | Real queries |

### Round 2 (whole-app audit)
| Severity | Problem | Cause | Fix |
| --- | --- | --- | --- |
| Critical | Hash Tables could not be completed, so Trees and Graphs stayed locked | Puzzle component chosen by topic; the linked-list puzzle got the bucket picker | `lib/puzzleKind.ts` chooses by data shape |
| High | Re-opening a level could flash its Summary or "Game Over" and save again | Level store kept the last run | Store is emptied on leaving |
| High | Locked levels opened by URL and paid XP | Order enforced only by the skill tree | Same rule on page and server (403) |
| High | Graph level rejected correct answers | One fixed BFS order | `lib/bfs.ts` accepts every valid order |
| High | Reset emails cannot send from Render free tier | Render blocks SMTP ports | Optional Brevo HTTPS sender |
| High | Dashboard pages showed stale or "Guest" data when logged out | No session check | `SessionGate` + `useSession` |
| Medium | "Course completed" linked to a missing level | Special value treated as a topic id | Handled in the banner |
| Medium | Practice mode blank when the CMS is down or empty | No empty/error state | Message and retry; one fetch per topic |
| Medium | Mistakes did not reset the practice streak in stack, tree and linked-list puzzles | `onFail` not wired | Wired |
| Medium | Reports showed "100% participation" and "Stable" | Hardcoded | Real participation and student count |
| Medium | Invisible or wrong colours | Classes such as `text-muted-foreground` were never defined | Theme tokens added |
| Medium | Selection sort unreadable in light mode | Hardcoded white text | Theme colours |
| Medium | Signup accepted 6 characters, server needed 8 | Rules out of sync | Both 8 |
| Medium | Request with no body returned 500 | `req.body` undefined in Express 5 | Default to `{}` |
| Low | No sign out on phones, no retry after failed save or game over, admin not mobile friendly, fake achievement bars, duplicate page ids, misleading bubble-sort arrow | | Fixed |

## 4. Missing pieces added
Retry buttons, locked-level screen, empty states, `npm run make-admin`, tests for the game rules.

## 5. and 6. Files and architecture
`git log -p` shows every change. New: `client/src/lib/{curriculum,puzzleKind,bfs,useSession}`, `client/src/components/SessionGate.tsx`, `server/scripts/makeAdmin.js`. Removed: unused `ThemeProvider.tsx`, `GameSync.tsx`. No database migration is needed: existing users keep their data, and old level aliases are normalised when read.

## 7. Testing actually performed
Package installs were blocked, so the real dependencies were not available.

- Client game-rule tests: 5 of 5 pass.
- Server tests: 52 of 53 pass, run against **stand-in** versions of Express, bcrypt, JWT and others, with a fake in-memory User model. The one failure is the rate-limit test, which needs the real package.
- TypeScript: run without library types, so it could only catch limited problems. Not a full type-check.
- **Not run:** the app itself, a browser walkthrough, `next build`, lint, MongoDB, Strapi, email sending.

Before relying on it: push to a branch, open a pull request so CI runs, then walk through the checklist.

### Manual checklist
1. Sign up, log out, log in. 
2. Complete all 10 levels in order, especially Hash Tables and Graphs.
3. Leave a level halfway and re-open it.
4. Type a locked level's URL.
5. Practice mode with the CMS running, then stopped.
6. Reset a password.
7. `make-admin`, then check the three admin pages.
8. Repeat the main screens in light mode and at phone width.

## 8. Known limitations
- Puzzles are checked in the browser, so a logged-in user could call the progress API for each unlocked level without solving it. Fixing this means validating moves on the server.
- Practice XP (50 per minute at most) is likewise trusted.
- Changing a password does not end existing sessions.
- Story levels are in code, not the CMS. The CMS `level` and `topic` layout fields are unused by the client.
- The CMS difficulty option is spelled `"normal "` (trailing space). Left alone so saved entries stay valid.
- CMS content lives in a local SQLite file that is not in git. Back it up with `npm run strapi export`.
- Only some puzzles cost hearts for a wrong move. Deciding that is a game-design choice.
- The root `package.json` lists packages nothing needs; safe to review.

## 9. Possible next steps
Deploy with a live link, validate answers server-side, add browser tests for the level flow.

## What I need to understand and be able to explain
- **Request path:** browser → Next.js `/api` rewrite → Express → middleware (`protect`, `admin`) → controller → MongoDB.
- **Sessions:** a JWT in an httpOnly cookie, so page scripts cannot read it.
- **Server-authoritative scoring:** the client says which level; `computeProgress` decides the XP.
- **Race conditions:** progress is saved only `if xp is still what I read` (compare-and-swap). OTP attempts use an atomic `$inc`.
- **Level formula:** level = floor(sqrt(xp / 100)) + 1.
- **Database:** one `User` collection holds progress, streak and reset state. `completedLevels` is a list of level ids.
- **React:** effect cleanup (why leaving a level must clear timers and state), and Zustand's persisted cache versus the server as the source of truth.
- **BFS:** uses a queue; several visit orders can be correct.

Concepts to study: Express middleware, hashing vs encryption, CORS and cookies, React effects, atomic database updates.
