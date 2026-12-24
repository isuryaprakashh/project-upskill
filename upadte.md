

# Project Upskill — Next.js Migration Plan

**Branch:** `migration/nextjs-app-router`  
**Target:** Next.js App Router + Vercel + MongoDB Atlas  
**Current production:** Existing Vite frontend and Express backend  
**Status:** Planning and repository audit completed; implementation pending.

---

## 1. Objective

Migrate Project Upskill from its existing Vite + React + Express architecture to a unified Next.js application deployed on Vercel.

The migration must:

- Preserve all existing functionality.
- Preserve existing user accounts and MongoDB data.
- Preserve the existing UI and design.
- Improve initial loading performance.
- Fix reliability issues in asynchronous operations and progress synchronization.
- Reduce unnecessary API calls.
- Maintain compatibility with the Expo mobile application.
- Eliminate the need for the separate Render backend after successful migration.

**Important:** This is an architectural migration, not a redesign or a feature-development exercise.

## 2. Existing Architecture

### Current stack

| Layer | Current technology |
|---|---|
| Web frontend | React 18 + Vite |
| Routing | React Router 6 |
| Backend | Express 4 + TypeScript |
| Database | MongoDB Atlas |
| Validation | Zod |
| Authentication | JWT + bcrypt |
| Shared logic | `@upskill/shared` |
| Mobile | Expo + React Native |
| Web hosting | Vercel |
| Backend hosting | Render |

### Current repository structure

```text
project-upskill/
├── shared/
│   └── src/
│       ├── client.ts
│       ├── sync.ts
│       ├── content.json
│       ├── logic.ts
│       ├── tasks.ts
│       └── types.ts
│
├── backend/
│   └── src/
│       ├── app.ts
│       ├── auth.ts
│       ├── config.ts
│       ├── schemas.ts
│       └── store/
│           ├── mongo.ts
│           ├── memory.ts
│           └── types.ts
│
├── web/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── lib/
│       └── styles.css
│
└── mobile/
    └── src/
```

## 3. Target Architecture

```text
                   Vercel
                     |
             Next.js Application
                     |
          ┌──────────┴──────────┐
          |                     |
     App Router             API Routes
          |                     |
     React UI              Route Handlers
          |                     |
          └──────────┬──────────┘
                     |
              Shared Package
                     |
                MongoDB Atlas
                     |
              Persistent Data


             Expo Mobile App
                     |
              Shared API Client
                     |
              Next.js API Routes
```

### Target technologies

| Layer | Target |
|---|---|
| Web framework | Next.js App Router |
| UI | React |
| Language | TypeScript |
| Backend API | Next.js Route Handlers |
| Database | MongoDB Atlas |
| Authentication | Existing JWT implementation |
| Validation | Existing Zod schemas |
| Shared logic | Existing shared package |
| Mobile | Existing Expo application |
| Deployment | Vercel |

### Architectural principle

The web application and backend API will be hosted together in one Next.js deployment.

The mobile application will continue to communicate with the backend through HTTP APIs.

The shared package will remain responsible for reusable client, synchronization, types and business logic.

---

# 4. Migration Phases

## Phase 1 — Repository preparation

**Objective:** Prepare a safe migration environment.

Tasks:

- [ ] Verify the migration branch.
- [ ] Verify that `main` remains untouched.
- [ ] Inspect the complete repository structure.
- [ ] Review all existing routes and their dependencies.
- [ ] Review all API endpoints.
- [ ] Review authentication and token refresh.
- [ ] Review database models and indexes.
- [ ] Review shared package dependencies.
- [ ] Identify Vite-specific functionality.
- [ ] Identify browser-only APIs and local storage usage.
- [ ] Record existing environment variables.
- [ ] Establish baseline build and test results.

Deliverable: A migration inventory and verified baseline.

## Phase 2 — Next.js foundation

**Objective:** Replace the Vite application structure with Next.js App Router.

Tasks:

- [ ] Introduce Next.js in the web application.
- [ ] Configure App Router.
- [ ] Configure TypeScript.
- [ ] Configure workspace dependencies.
- [ ] Configure build scripts.
- [ ] Configure aliases.
- [ ] Configure shared package imports.
- [ ] Move global styles.
- [ ] Preserve fonts and existing visual assets.
- [ ] Preserve metadata, icons and manifest.
- [ ] Configure environment variables.
- [ ] Configure Vercel-compatible build settings.

Proposed structure:

```text
web/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx
│   ├── login/
│   ├── register/
│   ├── tracks/
│   ├── s/[id]/
│   ├── a/[id]/
│   ├── progress/
│   ├── career/
│   ├── library/
│   ├── today-legacy/
│   ├── admin/
│   └── api/
│
├── components/
├── lib/
├── public/
└── package.json
```

The exact structure may be adjusted to preserve clean boundaries between routes, reusable components and API handlers.

## Phase 3 — Frontend migration

**Objective:** Migrate every existing page without changing its functionality.

Existing routes to preserve:

| Existing route | Target route |
|---|---|
| `/login` | `/login` |
| `/register` | `/register` |
| `/` | `/` |
| `/today-legacy` | `/today-legacy` |
| `/tracks` | `/tracks` |
| `/s/:id` | `/s/[id]` |
| `/a/:id` | `/a/[id]` |
| `/progress` | `/progress` |
| `/career` | `/career` |
| `/library` | `/library` |
| `/library/:page` | `/library/[page]` |
| `/admin` | `/admin` |

Tasks:

- [ ] Migrate authentication pages.
- [ ] Migrate the main dashboard.
- [ ] Migrate Today and To-do pages.
- [ ] Migrate learning tracks.
- [ ] Migrate session pages.
- [ ] Migrate article pages.
- [ ] Migrate progress dashboard.
- [ ] Migrate career tracker.
- [ ] Migrate library pages.
- [ ] Migrate admin dashboard.
- [ ] Migrate reusable components.
- [ ] Preserve existing responsive behavior.
- [ ] Preserve navigation and interactions.
- [ ] Preserve current visual design.

### Rendering strategy

Use Server Components where they provide a genuine benefit.

Use Client Components for:

- Interactive learning interfaces.
- Local progress state.
- Browser storage.
- Authentication interactions.
- Task management.
- Interactive forms.
- Components requiring browser APIs.

Avoid converting the entire application into a single client-rendered component.

## Phase 4 — Backend migration

**Objective:** Move Express APIs into Next.js Route Handlers.

Existing backend responsibilities must be preserved.

### API migration inventory

| API functionality | Target |
|---|---|
| Registration | `/api/auth/register` |
| Login | `/api/auth/login` |
| Token refresh | `/api/auth/refresh` |
| Logout | `/api/auth/logout` |
| Current user | `/api/me` |
| Progress GET | `/api/progress` |
| Progress PUT | `/api/progress` |
| Jobs | `/api/jobs` |
| Hackathons | `/api/hackathons` |
| Admin statistics | `/api/admin/stats` |
| Admin users | `/api/admin/users` |
| Health | `/api/health` |

The exact HTTP methods and request/response formats must match the existing backend.

### Backend implementation tasks

- [ ] Migrate registration.
- [ ] Migrate login.
- [ ] Migrate token refresh.
- [ ] Migrate logout.
- [ ] Migrate current-user endpoint.
- [ ] Migrate progress endpoints.
- [ ] Migrate job tracker endpoints.
- [ ] Migrate hackathon endpoints.
- [ ] Migrate admin endpoints.
- [ ] Migrate health endpoint.
- [ ] Preserve Zod validation.
- [ ] Preserve password hashing.
- [ ] Preserve JWT verification.
- [ ] Preserve token-version invalidation.
- [ ] Preserve user ownership checks.
- [ ] Preserve HTTP response contracts.
- [ ] Preserve error handling.
- [ ] Preserve rate limiting.
- [ ] Preserve security headers and CORS requirements.

Do not remove an existing security control simply because the hosting architecture changes.

## Phase 5 — MongoDB and serverless compatibility

**Objective:** Make database access reliable in Vercel's serverless environment.

The current MongoDB implementation connects through `MongoStore.connect()` and initializes indexes during connection.

For the new architecture:

- [ ] Implement a reusable MongoClient connection.
- [ ] Cache the connection across warm function invocations.
- [ ] Avoid creating a new database connection for every request.
- [ ] Initialize indexes safely.
- [ ] Preserve existing collection names.
- [ ] Preserve existing document formats.
- [ ] Preserve optimistic concurrency.
- [ ] Verify MongoDB Atlas connectivity.
- [ ] Configure an appropriate deployment region.
- [ ] Avoid unnecessarily closing shared clients after every request.

### Data preservation

Existing collections must remain intact:

- `users`
- `progress`
- `jobs`
- `hackathons`

Do not:

- Drop collections.
- Reset user records.
- Recreate user accounts.
- Change existing document identifiers.
- Perform destructive schema migrations without a separate approved plan.

## Phase 6 — Authentication and security

**Objective:** Ensure authentication works consistently across web and mobile.

Tasks:

- [ ] Preserve existing JWT payload structure.
- [ ] Preserve access-token expiration.
- [ ] Preserve refresh-token expiration.
- [ ] Preserve token-version checks.
- [ ] Verify refresh behavior.
- [ ] Verify expired-session behavior.
- [ ] Verify logout invalidation.
- [ ] Verify admin authorization.
- [ ] Validate all incoming API payloads.
- [ ] Protect sensitive endpoints.
- [ ] Configure production secrets.
- [ ] Verify cross-origin behavior for the mobile client.

Any change to token storage or cookie strategy must preserve mobile compatibility.

## Phase 7 — Progress synchronization audit

**Objective:** Improve reliability without losing user progress.

This is one of the most important parts of the migration.

### Existing behavior

The shared synchronization implementation currently:

1. Loads local progress.
2. Pulls server progress.
3. Merges local and remote state.
4. Debounces local persistence.
5. Debounces remote progress updates.
6. Serializes remote saves.
7. Uses version-based optimistic concurrency.
8. Merges and retries on HTTP 409 conflicts.

### Issues identified for investigation

**1. Local persistence and flush**

`persistNow()` starts a local store write without awaiting it.

`flush()` waits for the remote save queue but does not explicitly wait for pending local persistence.

This can create a situation where a flush completes before the latest local write has finished.

**2. Full-object synchronization**

The entire progress object is sent through the PUT endpoint.

As progress grows, the payload can become larger.

**3. Queue behavior**

The synchronization queue must be checked for redundant saves and outdated snapshots.

**4. Cross-device conflicts**

Concurrent updates from multiple devices must not silently overwrite newer progress.

### Required improvements

- [ ] Await local persistence writes.
- [ ] Ensure flush waits for pending local and remote operations.
- [ ] Preserve ordered synchronization.
- [ ] Ensure the newest state is eventually persisted.
- [ ] Avoid duplicate saves.
- [ ] Preserve 409 conflict handling.
- [ ] Preserve reset/epoch semantics.
- [ ] Handle network interruptions.
- [ ] Handle token expiration during synchronization.
- [ ] Test offline and reconnect behavior.
- [ ] Test concurrent updates across devices.

Do not introduce a complicated synchronization architecture unless measurements demonstrate the need.

Incremental synchronization should be considered only after the current full-object approach is measured and its limitations are established.

## Phase 8 — API and loading performance

**Objective:** Improve the user experience and reduce unnecessary work.

### Initial loading

- [ ] Keep authentication/session initialization efficient.
- [ ] Do not block the application shell on remote progress hydration.
- [ ] Display locally available progress immediately.
- [ ] Synchronize remote progress in the background.
- [ ] Avoid duplicate session requests.
- [ ] Avoid unnecessary loading screens.

### API optimization

- [ ] Audit all API calls.
- [ ] Identify duplicate requests.
- [ ] Identify unnecessary requests.
- [ ] Fetch career data only when needed.
- [ ] Fetch hackathon data only when needed.
- [ ] Keep admin API calls out of normal user startup.
- [ ] Parallelize independent requests where appropriate.
- [ ] Avoid repeated authentication refresh requests.
- [ ] Avoid fetching data already available in memory.

### Content loading

The existing `shared/src/content.json` is approximately 454 KB.

Do not automatically import the entire content dataset into the initial application bundle.

- [ ] Identify which pages require which content.
- [ ] Separate route-specific content where practical.
- [ ] Use dynamic imports where beneficial.
- [ ] Avoid loading DSA content on unrelated pages.
- [ ] Avoid loading unused lesson data.
- [ ] Measure actual bundle sizes.

### Performance measurement

Record:

- Initial page load.
- Time to interactive.
- JavaScript bundle size.
- API request count.
- API response times.
- MongoDB connection behavior.
- Progress synchronization duration.

Do not claim performance improvements without comparing measurements.

## Phase 9 — Mobile compatibility

**Objective:** Keep the existing Expo application working.

The mobile application must not be unnecessarily rewritten.

Tasks:

- [ ] Keep the existing Expo application.
- [ ] Preserve shared API client behavior.
- [ ] Preserve secure storage.
- [ ] Preserve mobile authentication.
- [ ] Preserve progress synchronization.
- [ ] Update `EXPO_PUBLIC_API_URL` to the new Vercel API base URL.
- [ ] Verify login.
- [ ] Verify token refresh.
- [ ] Verify progress retrieval.
- [ ] Verify progress updates.
- [ ] Verify job and hackathon APIs if used by mobile.
- [ ] Verify offline behavior.

The mobile app must be tested against the new backend before the old backend is retired.

## Phase 10 — Vercel deployment

**Objective:** Deploy the new architecture without disrupting production.

### Environment variables

Expected server-side variables:

```env
MONGODB_URI=
MONGODB_DB=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ADMIN_EMAILS=
```

Expected client-side variable:

```env
NEXT_PUBLIC_API_URL=
```

Only introduce a public API URL if the application actually needs it; same-origin requests should generally use relative paths.

Mobile configuration:

```env
EXPO_PUBLIC_API_URL=
```

### Deployment tasks

- [ ] Verify Vercel project configuration.
- [ ] Verify the repository connection.
- [ ] Configure the Next.js framework preset.
- [ ] Configure the correct root directory.
- [ ] Configure build settings.
- [ ] Configure production environment variables.
- [ ] Configure preview environment variables.
- [ ] Configure MongoDB Atlas network access.
- [ ] Deploy a preview.
- [ ] Test the preview thoroughly.
- [ ] Verify domain configuration.
- [ ] Deploy to production only after approval.

Do not expose MongoDB credentials or JWT secrets to client-side code.

## Phase 11 — Testing and verification

**Objective:** Prove that the migrated application works.

### Build checks

- [ ] Install dependencies.
- [ ] Run TypeScript checks.
- [ ] Run lint checks.
- [ ] Run unit tests.
- [ ] Run production build.
- [ ] Check route generation.
- [ ] Check API route behavior.

### Authentication tests

- [ ] Register a new account.
- [ ] Log in.
- [ ] Refresh access token.
- [ ] Log out.
- [ ] Reject invalid credentials.
- [ ] Reject expired sessions.
- [ ] Verify admin access restrictions.

### Data tests

- [ ] Retrieve existing progress.
- [ ] Save progress.
- [ ] Update tasks.
- [ ] Save notes.
- [ ] Save solved problems.
- [ ] Update learning completion.
- [ ] Create and update jobs.
- [ ] Create and update hackathons.
- [ ] Delete records.
- [ ] Verify data survives reloads.

### Synchronization tests

- [ ] Local-first loading.
- [ ] Background remote hydration.
- [ ] Offline updates.
- [ ] Reconnection.
- [ ] Concurrent updates.
- [ ] Version conflicts.
- [ ] Reset behavior.
- [ ] Flush behavior.
- [ ] Cross-device synchronization.

### Mobile tests

- [ ] Mobile login.
- [ ] Mobile token refresh.
- [ ] Mobile progress loading.
- [ ] Mobile progress updates.
- [ ] Mobile offline synchronization.

### UI tests

- [ ] Every existing route loads.
- [ ] Navigation works.
- [ ] Forms work.
- [ ] Responsive layouts work.
- [ ] Existing visual design is preserved.
- [ ] Browser console has no migration-related errors.

## Phase 12 — Production cutover

**Objective:** Move production traffic safely.

Recommended sequence:

1. Complete migration on the dedicated branch.
2. Run all automated checks.
3. Deploy a Vercel preview.
4. Test all critical workflows.
5. Verify database connectivity.
6. Verify mobile compatibility.
7. Confirm production environment variables.
8. Merge only after review and approval.
9. Deploy the new production version.
10. Verify the production domain.
11. Monitor errors and synchronization.
12. Retire the Render backend only after successful verification.

### Rollback strategy

If the new deployment fails:

- Revert the deployment to the previous stable version.
- Keep the original backend available during the transition.
- Do not delete MongoDB collections.
- Do not modify existing account records.
- Restore the previous API endpoint for mobile if necessary.
- Investigate the failure before retrying.

The old Render service must remain available until the migration is confirmed stable.

---

# 5. Scope Boundaries

### Included

- Vite to Next.js migration.
- React Router to App Router migration.
- Express to Next.js API migration.
- MongoDB serverless connection improvements.
- Authentication compatibility.
- Progress synchronization reliability.
- API request optimization.
- Content loading optimization.
- Vercel deployment configuration.
- Expo mobile API compatibility.
- Testing and production cutover preparation.

### Explicitly excluded

- UI redesign.
- New product features.
- New learning tracks.
- Redis or Kafka.
- Microservices.
- Kubernetes.
- Unnecessary database redesign.
- Rewriting the mobile application.
- Unnecessary dependency replacement.
- Replacing the existing authentication system without a demonstrated requirement.

**Rule:** Do not expand the scope unless an actual migration blocker requires it.

# 6. Definition of Done

The migration is complete only when all of these conditions are satisfied:

| Requirement | Completion condition |
|---|---|
| Next.js | Production build succeeds |
| Frontend | All existing routes work |
| Backend | All existing API contracts work |
| Database | Existing data remains accessible |
| Authentication | Login, refresh and logout work |
| Progress | Existing progress remains intact |
| Sync | Offline and concurrent sync tests pass |
| Performance | Baseline comparison is documented |
| Mobile | Expo app communicates with new API |
| Security | Existing security controls are preserved |
| Vercel | Preview and production deployments work |
| Rollback | Previous deployment can be restored |
| Render | Retired only after successful cutover |

---

# 7. Current Status

| Area | Status |
|---|---|
| Existing architecture audit | Completed |
| API inventory | Initial audit completed |
| Performance/sync review | Initial audit completed |
| Migration branch | Created |
| Next.js foundation | Pending |
| Frontend migration | Pending |
| Backend migration | Pending |
| MongoDB adaptation | Pending |
| Sync improvements | Pending |
| Mobile compatibility testing | Pending |
| Automated testing | Pending |
| Vercel preview | Pending |
| Production deployment | Pending |
| Render retirement | Pending |

## 8. Execution Order

The implementation should follow this sequence:

```text
1. Repository setup
       |
2. Next.js foundation
       |
3. Frontend route migration
       |
4. Shared package compatibility
       |
5. Backend API migration
       |
6. MongoDB serverless adaptation
       |
7. Authentication verification
       |
8. Progress sync fixes
       |
9. Performance optimization
       |
10. Expo compatibility
       |
11. Automated and manual testing
       |
12. Vercel preview deployment
       |
13. Production cutover
       |
14. Render retirement
```

## Final Objective

Deliver one stable Next.js application that replaces the existing Vite + Express deployment, preserves all existing user data and functionality, improves loading and synchronization reliability, and continues supporting the existing Expo mobile app.

**Do not sacrifice data integrity or production stability for migration speed.**

