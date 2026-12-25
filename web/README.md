# Web app (Next.js App Router)

Unified Next.js 15 frontend + API Route Handlers deployed on Vercel with MongoDB Atlas.

## Local development

For a quick local run with an in-memory store (PowerShell):

```powershell
$env:STORE="memory"
$env:JWT_ACCESS_SECRET="local-dev-access-secret-123456"
$env:JWT_REFRESH_SECRET="local-dev-refresh-secret-123456"
npm run dev -w web
```

For MongoDB Atlas, copy `.env.example` to `.env.local`, fill in your values, and run:

```bash
npm run dev -w web     # http://localhost:5173
npm run build -w web   # production build & typecheck
```

## Structure

- `app/` — App Router pages (`/`, `/login`, `/tracks`, `/s/[id]`, `/a/[id]`, `/progress`, `/career`, `/notepad`, `/admin`, `/library`, `/library/[page]`, `/today-legacy`) and `globals.css`
- `app/api/` — Route Handlers (`/api/health`, `/api/auth/*`, `/api/me`, `/api/progress`, `/api/jobs*`, `/api/hackathons*`, `/api/admin/*`)
- `components/` — `AuthGate`, `AuthForm`, `Shell`, `LibraryView`, `SpeakSheet`, `ui`
- `lib/` — client API (`api.ts`), SWR cache (`cache.ts`), and offline-first sync hook (`progress.ts`)
- `lib/server/` — serverless-cached MongoDB store (`mongo.ts`), in-memory store (`memory.ts`), auth (`auth.ts`), Zod schemas (`schemas.ts`), config & HTTP helpers
- `public/` — icons and web app manifest
- `../vercel.json` — Vercel service configuration (single `web` Next.js service)
