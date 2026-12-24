# Project Upskill 3.0 — Technical Specification

Status: Approved product decisions; implementation baseline.
Branch: `redesign/v3`
Scope: exactly three primary areas — To-do, Career, Admin.

## 1. Locked product decisions

- DSA selection: **Both**. Suggest the next eligible curated problem automatically; allow the user to replace the suggestion manually. Replacing a suggestion must not mark the original problem solved.
- Backlog: **All**. Every incomplete task occurrence remains discoverable. Recurring tasks are represented as date-specific occurrences; do not create duplicate carry-over tasks.
- Mobile: **Together**. Web and Expo mobile are developed against the same domain contracts and API, with parity checkpoints during each domain implementation.

## 2. Product scope

### To-do
- Two fixed daily habits: System Design (Vidya Bodha) and one DSA problem.
- Additional custom one-off and recurring tasks.
- Today, Backlog, History, and Task Detail are views within To-do, not primary navigation destinations.
- Backlog includes every incomplete occurrence, grouped by overdue, today, and upcoming.
- A missed recurring occurrence retains its original due date. Completing yesterday's occurrence must not complete today's occurrence.
- DSA suggestions use the curated catalogue and solved history; users can replace today's suggestion with another eligible curated problem.

### Career
Four views: Jobs, Hackathons, Where to look, Templates.
- Jobs preserve company, role, location, status, link, referral, applied date, follow-up date, and notes. Statuses: Saved, Applied, OA, Interview, Offer, Rejected.
- Hackathons preserve name, platform, status, deadline, team, link, and notes. Statuses: Interested, Registered, Submitted, Result.
- Preserve existing resources and templates. Provide search, filtering, sorting, deadlines, follow-ups, and template copy actions.

### Admin
Admin-only overview, searchable/paginated users, learning activity, and system/sync health. Authorization must be enforced by the backend. Avoid building a large CMS unless the content workflow requires it.

## 3. Design direction

Combine the repository's existing design specification with the Sarvam Indus reference:
- Near-white canvas (#FCFCFC), charcoal text (#1F1F1F), quiet secondary text, thin #E6E6E6 borders.
- Editorial serif display headings paired with a clean sans-serif interface font; use named fonts only after verifying availability and licensing.
- Spacious layouts, clear hierarchy, restrained indigo (#556ADC) and warm accents, 14–16px card radii, rounded controls.
- Small purposeful geometric/illustrative motifs; subtle motion and micro-interactions; reduced-motion support.
- Avoid generic AI gradients, heavy shadows, excessive glassmorphism, and copying Sarvam logos or proprietary assets.
- Keep layouts responsive, keyboard accessible, and contrast compliant.
- Do not force the login screen's split-panel composition onto every dashboard.

## 4. Architecture

Retain the current modular monolith and existing stack; evolve incrementally.
- Web: React, TypeScript, Vite.
- Mobile: Expo / React Native.
- Backend: Node.js, Express, TypeScript.
- Database: MongoDB Atlas.
- Shared package: domain types, validation schemas, deterministic business rules, API contracts.
- Server state: TanStack Query (introduce only if it fits the current dependency baseline).
- Web local persistence: IndexedDB (Dexie or equivalent).
- Mobile local persistence: Expo SQLite.
- Sync: durable outbox, idempotent operations, per-record versions, retries, and conflict handling.

Do not introduce microservices, Redis, Kafka, or a new infrastructure tier without measured need. Preserve current deployment topology until performance measurements justify a change.

## 5. Domain model

### TaskDefinition
- id, userId, title, description
- kind: system_design | dsa | custom
- recurrence: daily | weekly | once
- active, createdAt, updatedAt

### TaskOccurrence
- id, userId, definitionId, dueDate (YYYY-MM-DD in the user's configured timezone)
- status: pending | completed | missed
- completedAt, contentRef, selectedBy: system | user
- version, createdAt, updatedAt

Unique index: (userId, definitionId, dueDate).
Backlog index: (userId, status, dueDate).
Generate recurring occurrences idempotently. Never materialize a missed habit as a new duplicate task.

### LearningActivity
- id, userId, contentId, contentType: vidya_bodha | dsa
- action: read | solved, occurredAt

Preserve legacy notes, reading history, solved records, and useful activity history during migration. Existing jobs and hackathons must also be preserved.

### Career records
Retain existing Job and Hackathon contracts and fields; add only fields required for timestamps, follow-ups, and safe concurrency. Do not break existing API consumers without a compatibility plan.

## 6. API contract direction

Use versioned endpoints under /api/v1. All user-owned resources are scoped to the authenticated principal on the server.

Tasks:
- GET /tasks/today
- GET /tasks/backlog
- GET /tasks/history
- POST /tasks
- PATCH /tasks/:id
- POST /tasks/:id/complete
- POST /tasks/:id/reschedule
- DELETE /tasks/:id
- POST /tasks/dsa/suggestion
- POST /tasks/dsa/replace

Learning:
- GET /learning/vidya-bodha
- GET /learning/dsa
- POST /learning/activity

Career:
- GET/POST /career/jobs
- PATCH/DELETE /career/jobs/:id
- GET/POST /career/hackathons
- PATCH/DELETE /career/hackathons/:id
- GET /career/resources
- GET /career/templates

Admin:
- GET /admin/overview
- GET /admin/users (paginated)
- GET /admin/users/:id
- GET /admin/system

Final request/response schemas must be aligned with the actual current routes and data contracts before implementation.

## 7. Async, caching, and offline behavior

- Render the authenticated shell from local auth/cache without waiting for remote progress.
- Persist local mutations before attempting remote sync.
- Update UI optimistically and roll back or mark errors on definitive failure.
- Use durable outbox operations with idempotency keys.
- Parallelize independent requests; serialize only conflicting writes to the same entity.
- Use per-record versions and explicit conflict policy; never silently overwrite concurrent user data.
- Apply request timeouts, cancellation, retry backoff, and cache invalidation.
- Keep web and mobile sync semantics consistent.

Performance targets (not yet measured): cached shell <500ms; local task interaction <100ms; cached navigation <200ms; API p95 <300ms; LCP <2.5s; CLS <0.1. Measure Render cold starts separately from warm API latency.

## 8. Security and data integrity

- Enforce authentication and ownership checks server-side.
- Enforce admin role checks server-side.
- Validate all request payloads at API boundaries.
- Add database indexes and pagination; use aggregation for admin summaries.
- Make mutations idempotent and protect against duplicate task occurrence creation.
- Do not expose secrets or credentials in the client.
- Audit destructive admin operations and migrations.

## 9. Migration plan

1. Back up production data and inspect representative legacy documents.
2. Create new collections and indexes without deleting legacy data.
3. Write an idempotent migration for progress, notes, reading/solved history, jobs, and hackathons.
4. Compare record counts, per-user references, and sampled histories.
5. Run compatibility tests with web and mobile.
6. Enable the new read/write path behind a controlled rollout.
7. Monitor errors and reconcile discrepancies.
8. Retain legacy data through a rollback window; delete nothing until explicitly verified.

## 10. Testing and acceptance

- Unit tests for recurrence, timezone boundaries, backlog inclusion, DSA suggestion/replacement, and career transitions.
- API integration tests for auth, ownership, admin roles, pagination, idempotency, and conflicts.
- Sync tests for offline writes, retry, duplicate delivery, reconnect, and multi-device edits.
- Migration tests for counts, references, and historical preservation.
- Web/mobile integration and responsive/accessibility tests.
- End-to-end flows for daily tasks, backlog, career tracking, and admin access.

Release acceptance:
- Exactly three primary navigation destinations.
- Both daily tasks and custom tasks work.
- DSA suggestion and manual replacement work.
- All incomplete occurrences are visible without duplicates.
- Career data and existing records are preserved.
- Admin APIs are protected.
- Web and mobile use the same domain rules.
- Offline changes reconcile safely.
- Startup is not blocked by remote progress.
- Production migration is verified and rollback is possible.

## 11. Implementation sequence

1. Baseline audit and current contract inventory.
2. Shared domain types, schemas, and deterministic task rules.
3. Backend task/learning APIs and database indexes.
4. Migration tooling and data verification.
5. Local-first persistence and sync protocol on both clients.
6. Web and mobile shell and To-do implementation.
7. Career redesign and API alignment.
8. Admin redesign, aggregation, and pagination.
9. Full test matrix, performance measurement, deployment, and rollout.

## 12. Working rules

- All implementation changes stay on `redesign/v3`; keep `main` untouched.
- Make small, reviewable commits.
- Inspect existing code before changing contracts or deleting functionality.
- Preserve working features and user data.
- Do not claim tests, builds, or deployments passed unless actually run.
- Do not merge or run destructive production migrations without explicit approval.
