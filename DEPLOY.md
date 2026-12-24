# Going live: one database, one backend, web and iPhone

```
iPhone app ─┐
            ├──>  Backend on Render  ──>  MongoDB Atlas
Web app ────┘     (free)                   (free, 512 MB)
```

Both apps talk to the same backend, so the same account and progress show up everywhere.
Do the steps in order. About 30 minutes the first time.

## 1. MongoDB Atlas (the database)

1. **Change your database password first** (it was shared in a chat). Atlas: *Database Access* > your user > *Edit* > *Edit Password*.
2. *Network Access* > *Add IP Address* > **Allow access from anywhere** (`0.0.0.0/0`).
   Render's free plan has no fixed IP address, so this is required. Your strong password is what protects the database.
3. *Database* > *Connect* > *Drivers*. Copy the connection string and put your new password in it.

## 2. Backend on Render

1. Sign up at render.com with your GitHub account (isuryaprakashh). No card needed.
2. *New* > *Blueprint* > pick `project-upskill`. Render reads `render.yaml`.
3. When asked, fill in:
   - `MONGODB_URI`: the string from step 1.
   - `CORS_ORIGINS`: leave as `http://localhost:5173` for now. You'll update it in step 3.
   The two JWT secrets are generated for you.
4. Wait for the deploy, then open `https://<your-service>.onrender.com/health`. It should say `{"ok":true}`.

**Free plan note:** the server sleeps after 15 minutes with no visitors. The first request after that takes about a minute; the apps show "The server is waking up" while you wait. Render's paid plan removes the sleep.

## 3. Web app on Vercel (Next.js App Router — `migration/nextjs-app-router`)

The `migration/nextjs-app-router` branch combines the web frontend and Express API into one Next.js app in `web/`.

1. In Vercel: **Add New Project** > import `project-upskill`.
2. Settings:
   - **Root Directory:** `.` (repository root — configured via root `vercel.json`)
   - Root `vercel.json` deploys `web` as a single **Next.js** service serving both the UI and `/api/*` Route Handlers.
3. Environment variables:
   - `MONGODB_URI`: your MongoDB Atlas connection string
   - `MONGODB_DB`: `upskill`
   - `JWT_ACCESS_SECRET`: long random string
   - `JWT_REFRESH_SECRET`: different long random string
   - `ADMIN_EMAILS`: comma-separated admin email(s)
   - `CORS_ORIGINS`: `*` (or your web + mobile origins)
4. Deploy. Open `https://<your-vercel-domain>/api/health` — it should return `{"ok":true}`.
5. If your custom domain DNS is on Cloudflare, add a `CNAME` record in Cloudflare pointing to Vercel (with proxy/DNS set as Vercel instructs).
6. For mobile, set `EXPO_PUBLIC_API_URL=https://<your-vercel-domain>/api` and test before retiring Render.

---

## 3 (legacy). Web app on Cloudflare Pages (Vite)

1. Cloudflare dashboard > *Workers & Pages* > *Create* > *Pages* > connect to Git > `project-upskill`.
2. Settings:
   - Build command: `npm ci && npm run build -w web`
   - Build output directory: `web/dist`
   - Environment variable: `VITE_API_URL` = your Render address, like `https://upskill-api.onrender.com`
   - Environment variable: `NODE_VERSION` = `22`
3. Deploy. Then *Custom domains* > add something like `upskill.yourdomain.com` (your domain already uses Cloudflare DNS, so it's one click).
4. Back in Render, set `CORS_ORIGINS` to your web address, for example `https://upskill.yourdomain.com,https://project-upskill.pages.dev`. Save, and Render redeploys.

## 4. On your iPhone

### Option A: Home Screen app (free, no expiry, recommended)

Open your web address in **Safari** > Share > **Add to Home Screen**. It opens full screen with its own icon.

### Option B: native app, sideloaded (migration complete; device validation still required)

1. In GitHub: *Settings* > *Secrets and variables* > *Actions* > *Variables* > add `API_URL` = your Render address.
2. *Actions* tab > **iOS app for sideloading** > *Run workflow*. When it finishes, download `ProjectUpskill-ipa` from the run page and unzip it to get `ProjectUpskill.ipa`.
3. Install **SideStore** on your iPhone (follow the official guide at sidestore.io; it needs a computer once for setup).
4. Open the `.ipa` in SideStore and sign in with your Apple ID.
5. Turn on *Settings* > *Privacy & Security* > *Developer Mode* if iOS asks.

With a free Apple ID, sideloaded apps expire after 7 days. SideStore can refresh them over Wi-Fi from the phone itself.

**About this workflow:** it was written for this project but hasn't been run yet. If a step fails, the error on the Actions page says why. The most likely cause is the Xcode version on GitHub's Macs: Expo SDK 58 is built for iOS 27, so it needs Xcode 27.

### Option C: the paid route

The Apple Developer Program lets Expo's cloud service (EAS) build a signed app you install from a link, valid for a year, plus TestFlight. Run `npx eas-cli@latest build --platform ios --profile preview` in `mobile/`.

## Release smoke-test checklist

Run these checks against the deployed URLs after the branch is deployed. A green GitHub Actions run checks code; it does not prove that Render, MongoDB Atlas, Cloudflare Pages, environment variables or CORS are configured correctly.

- [ ] `GET https://<your-service>.onrender.com/health` returns HTTP 200 and `{"ok":true}`.
- [ ] The web app loads over HTTPS and registration/login work.
- [ ] Create a custom To-do task, complete it, then sign in to the same account in a private window or second browser. Confirm the task and completion state appear there.
- [ ] Complete a task on the second browser and confirm it appears on the first after sync.
- [ ] Refresh both browsers and confirm tasks, backlog and history remain intact.
- [ ] Test a temporary offline edit, reconnect, and confirm the offline change syncs without duplicating occurrences.
- [ ] Confirm browser devtools show no CORS, 4xx/5xx or uncaught runtime errors.
- [ ] On a physical phone, test responsive web navigation and task interactions. Test the Expo app separately before describing native mobile as release-ready.
- [ ] Confirm `CORS_ORIGINS` on Render includes the exact production web origin.

Do not treat this checklist as completed until each item has been exercised against the live deployment.
