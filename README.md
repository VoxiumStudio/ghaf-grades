# GHAF Grades

A React + Vite application for GHAF's school grade championship.

## Pages

- `/` — overview
- `/standings` — overall standings
- `/grades/9` through `/grades/12` — grade tables
- `/matches` — match history
- `/players/:id` — player profile
- `/admin` — admin sign-in and management

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Add your Firebase Web API key to `.env`. The Firebase project settings are already filled in.

## Firebase setup

1. Enable **Authentication → Email/Password**.
2. Ensure the administrator account exists and its UID matches `VITE_GHAF_ADMIN_UID`.
3. Ensure `/grades/admins/{uid}` contains `{ "role": "admin" }`.
4. Keep the `/grades` Realtime Database rules in place. The app reads `/grades/players` and `/grades/matches`, and checks `/grades/admins/{uid}/role`.
5. Add your deployed domain to Firebase Authentication's authorized domains.

The app uses the existing `/grades` database namespace and does not change other GHAF data.

## Deploy to Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add the `.env` values under Vercel Project Settings → Environment Variables.

## Scoring

- Win: 1 point
- Draw: 0.5 points
- Loss: 0 points
