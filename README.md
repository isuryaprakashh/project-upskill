# Project Upskill

A personal interview-prep course with four tracks (Java + Backend, DSA in Java, Python + AI/ML, and System Design through one [Vidya Bodha](https://www.vidya-bodha.com/) article a day), revision that brings things back before you forget them, and one backend shared by the web and mobile apps. See [CURRICULUM.md](CURRICULUM.md) for the full plan and the Vidya Bodha audit.

## What's in this repo

| Folder | What it is | Status |
|---|---|---|
| `backend/` | Node + TypeScript API (Express, MongoDB, JWT login) | Build and automated tests in CI |
| `web/` | React + TypeScript web app (Vite) | Production build checked in CI |
| `shared/` | Course content, types, API client, offline sync, schedule, revision queue and synced To-do rules | Automated tests in CI |
| `mobile/` | React Native app (Expo SDK 58) | Screens migrated to current shared APIs; typechecked in CI. Native device testing remains outstanding |
| `workers/jobs/` | Cloudflare Worker that collects fresher-friendly remote jobs | Built |
| `legacy/` | The original single-file app, still usable on its own | Reference |

## Run it on your computer

You need [Node.js 20 or newer](https://nodejs.org).

```bash
# 1. Install everything (run once, from this folder)
npm install

# 2. Set up the backend
cd backend
copy .env.example .env        # macOS/Linux: cp .env.example .env
# Open .env and fill in MONGODB_URI and the two JWT secrets.
# No database yet? Add the line STORE=memory to try it with nothing saved.
npm run dev                   # API on http://localhost:4000

# 3. In a second terminal, start the web app
cd web
copy .env.example .env
npm run dev                   # opens on http://localhost:5173
```

Create an account in the web app and you're in. Sign in on another browser to see your progress follow you.

```bash
# 4. Optional: the mobile app (see mobile/README.md for phone setup)
cd mobile
npm install
npm start
```

## Useful commands

| Command (from the repo root) | What it does |
|---|---|
| `npm test` | Runs shared and backend automated tests |
| `npm run check` | Builds shared/backend/web and runs shared/backend tests; CI also typechecks mobile in its own job |
| `npm run build` | Type-checks and builds everything |
| `npm run dev:backend` / `npm run dev:web` / `npm run dev:mobile` | Starts one part |

## How the pieces fit

- **Accounts:** email and password. Passwords are hashed with bcrypt. Login returns a short-lived access token and a 30-day refresh token.
- **Progress and To-do:** each app saves account progress locally first, then syncs it to the backend. Task definitions, dated occurrences, completion history and selected DSA suggestions are part of shared progress, so they follow the signed-in account across devices. If two devices save at once, the server detects the version conflict and the apps merge their copies.
- **Course content** lives in `shared/src/content.json`. Web and mobile both read it, so they always match.
- **Shared code:** the API client (`createClient`), offline sync (`createProgressSync`) and course helpers live in `shared/`. Web and mobile only add their own storage and screens.
- **Mobile** is its own npm project (it uses React 19 while web uses React 18), and reads `shared/` through a local link.
- **Jobs and hackathons** are stored per user in MongoDB.

## The API

| Method and path | Purpose |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Create an account, sign in |
| `POST /auth/refresh`, `POST /auth/logout` | Renew tokens, sign out everywhere |
| `GET /me` | The signed-in user |
| `GET /progress`, `PUT /progress` | Read and save progress (with a version number) |
| `GET/POST /jobs`, `PUT/DELETE /jobs/:id` | Job tracker |
| `GET /admin/stats`, `GET /admin/users` | Admin dashboard (emails in `ADMIN_EMAILS` only, read-only) |
| `GET/POST /hackathons`, `PUT/DELETE /hackathons/:id` | Hackathon tracker |

## Deploying

See **[DEPLOY.md](DEPLOY.md)** for the full step-by-step: MongoDB Atlas, the backend on Render (`render.yaml`), the web app on Cloudflare Pages, and installing on your iPhone.

## Security checklist

- [ ] Change the MongoDB password that was shared in chat, before first use.
- [ ] Never commit `.env`. It is already in `.gitignore`.
- [ ] Use two different long random strings for the JWT secrets.
- [ ] In MongoDB Atlas, restrict Network Access to your backend host when you deploy.
