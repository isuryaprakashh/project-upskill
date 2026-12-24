# Going live: Next.js App Router on Vercel + MongoDB Atlas

```
iPhone app (Expo) ─┐
                   ├──>  Next.js App Router on Vercel  ──>  MongoDB Atlas
Web app ───────────┘     (UI + /api/* Route Handlers)       (free, 512 MB)
```

Both web and mobile talk to the same Next.js `/api/*` backend, so the same account and progress sync everywhere.

## 1. MongoDB Atlas

1. *Database Access* > ensure you have a strong database password.
2. *Network Access* > *Add IP Address* > **Allow access from anywhere** (`0.0.0.0/0`).
3. *Database* > *Connect* > *Drivers* > copy the connection string into `MONGODB_URI`.

## 2. Deploy on Vercel

1. In Vercel: **Add New Project** > import `isuryaprakashh/project-upskill`.
2. **Root Directory:** `.` (repository root — configured via root `vercel.json`, which deploys `web` as a single **Next.js** service).
3. Add Environment Variables:
   - `MONGODB_URI`: your MongoDB Atlas connection string
   - `MONGODB_DB`: `upskill`
   - `JWT_ACCESS_SECRET`: long random string
   - `JWT_REFRESH_SECRET`: different long random string
   - `ADMIN_EMAILS`: comma-separated admin email(s)
   - `CORS_ORIGINS`: `*` (or your web + mobile origins)
4. Deploy. Open `https://<your-vercel-domain>/api/health` — it should return `{"ok":true}`.
5. If your custom domain DNS is on Cloudflare, add the `CNAME` record Vercel gives you.

## 3. Expo mobile app

Set `EXPO_PUBLIC_API_URL=https://<your-vercel-domain>/api` in `mobile/` (or your GitHub Actions `API_URL` variable for iOS sideloading builds).

## Release smoke-test checklist

- [ ] `GET https://<your-vercel-domain>/api/health` returns HTTP 200 and `{"ok":true}`.
- [ ] Registration, login, refresh, and logout work over HTTPS.
- [ ] Create a custom To-do task, complete it, then sign in on a second browser/device and confirm sync works.
- [ ] Refresh and confirm tasks, backlog, history, and progress remain intact.
- [ ] Confirm no CORS, 4xx/5xx, or uncaught runtime errors in DevTools.
- [ ] Verify the Expo mobile app against `https://<your-vercel-domain>/api`.
