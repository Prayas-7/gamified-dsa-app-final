# Gamified DSA App

A web app that teaches data structures and algorithms through interactive puzzles instead of passive reading. Learners work through a skill tree of topics, solve visual puzzles (swap bars to sort an array, build a tree, traverse a graph), take quizzes, and earn XP, levels and daily streaks. Admins can see user stats and analytics, and content editors can add practice challenges without touching code.

<!-- Add 2-3 screenshots here: dashboard / skill tree, a puzzle in progress, admin analytics -->

## Features

- **10 DSA topics, unlocked in order:** arrays, linked lists, stacks, linear search, binary search, bubble sort, selection sort, hash tables, trees and graphs
- **Interactive puzzles** for most topics, plus intro stages and quizzes
- **Gamification:** XP, levels, daily streaks, a leaderboard and a skill-tree dashboard
- **Authentication:** email and password signup, Google sign-in, and password reset by emailed one-time code (OTP)
- **Admin area:** user list, summary stats and charts (average XP, level distribution)
- **Headless CMS:** practice-mode challenges are managed in Strapi (story-mode levels are defined in `client/src/lib/levels`)

## Tech stack

| Part | Stack |
| --- | --- |
| `client` | Next.js, React, TypeScript, Tailwind CSS, Zustand, Framer Motion, Recharts |
| `server` | Node.js, Express, MongoDB with Mongoose, JWT, bcrypt, Helmet, Nodemailer |
| `cms` | Strapi (TypeScript) |

## Getting started

You need Node.js and a MongoDB database (local or Atlas).

```bash
git clone https://github.com/Prayas-7/gamified-dsa-app-final.git
cd gamified-dsa-app-final
```

**1. Server**: copy `server/.env.example` to `server/.env` and fill in `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL`.

```bash
cd server && npm install && npm run dev      # http://localhost:5000
npm run make-admin -- you@example.com        # after signing up, to open /admin
```

**2. CMS** (only needed for practice mode): copy `cms/.env.example` to `cms/.env` and fill in the keys.

```bash
cd cms && npm install && npm run develop     # http://localhost:1337
```

In the Strapi admin: create Topics whose `topicId` is `arrays`, `linked-lists`, `trees`, `stacks` or `selection-sort`, add and **publish** Challenges, then under Settings > Users & Permissions > Roles > Public allow `find` on Challenge and Topic.

**3. Client**: copy `client/.env.example` to `client/.env.local`.

```bash
cd client && npm install && npm run dev      # http://localhost:3000
```

The browser calls `/api/...` on the Next.js site, which forwards to `BACKEND_URL`. Leave `NEXT_PUBLIC_API_URL` unset.

## Mobile app (Android)

A native React Native / Expo app lives in [`/mobile`](mobile/README.md). It uses the same API and accounts as the website (XP is decided by the server). Setup, APK build and the dependency list are in [mobile/README.md](mobile/README.md); see also [docs/MOBILE_CHANGELOG.md](docs/MOBILE_CHANGELOG.md) and [docs/MOBILE_TESTING_REPORT.md](docs/MOBILE_TESTING_REPORT.md).

## Tests

```bash
cd server && npm test
cd client && npm test && npm run lint && npm run build
```

## Deploying

| Where | Variables |
| --- | --- |
| API (e.g. Render) | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`, `BREVO_API_KEY`, `EMAIL_USER`, `GOOGLE_CLIENT_ID`, `TRUST_PROXY_HOPS=2` when behind Vercel |
| Client (e.g. Vercel) | `BACKEND_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_STRAPI_URL` |

Practice mode needs a deployed Strapi. Without one it shows "Challenges are unavailable"; story mode still works.

## Project structure

```
client/   Next.js frontend (landing page, dashboard, puzzles, admin pages)
server/   Express REST API (auth, game progress, leaderboard, admin analytics)
cms/      Strapi content types: Topic, Level, Challenge
```

## Author

Built solo as a final-year project for BSc (Hons) Computer Science.
