# Gamified DSA App

A web app that teaches data structures and algorithms through interactive puzzles instead of passive reading. Learners work through a skill tree of topics, solve visual puzzles (swap bars to sort an array, build a tree, traverse a graph), take quizzes, and earn XP, levels and daily streaks. Admins can see user stats and analytics, and content editors can add new challenges without touching code.

<!-- Add 2-3 screenshots here: dashboard / skill tree, a puzzle in progress, admin analytics -->

## Features

- **10 DSA topics:** arrays, linked lists, stacks, linear search, binary search, bubble sort, selection sort, hash tables, trees and graphs
- **Interactive puzzles** for most topics, plus intro stages and quizzes
- **Gamification:** XP, levels, daily streaks, a leaderboard and a skill-tree dashboard
- **Authentication:** email and password signup, Google sign-in, and password reset by emailed one-time code (OTP)
- **Admin area:** user list, summary stats and charts (average XP, level distribution)
- **Headless CMS:** topics, levels and challenges are managed in Strapi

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

**1. Server** (`server/.env`)

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
```

```bash
cd server && npm install && npm run dev   # if there is no dev script, use: npx nodemon server.js
```

**2. CMS** (copy `cms/.env.example` to `cms/.env` and fill in the keys)

```bash
cd cms && npm install && npm run develop   # runs on http://localhost:1337
```

**3. Client** (`client/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

```bash
cd client && npm install && npm run dev   # runs on http://localhost:3000
```

## Project structure

```
client/   Next.js frontend (landing page, dashboard, puzzles, admin pages)
server/   Express REST API (auth, game progress, leaderboard, admin analytics)
cms/      Strapi content types: Topic, Level, Challenge
```

## Author

Built solo as a final-year project for BSc (Hons) Computer Science.
