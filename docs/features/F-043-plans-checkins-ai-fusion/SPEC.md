# F-043 — Plans, check-ins and mentor/admin gaps from the AI Studio fusion

## Problem

The AI Studio export (`se-project.zip`) shipped a Vue frontend plus an
in-memory Node mock server (`server/store.ts`, `server/routes.ts`). The frontend
is already the one on `admin-panel`, but it calls endpoints the FastAPI backend
never had: plans, daily check-ins, a mentor's view of a client's routines, an
admin mentor unassignment, admin user detail and a plan switch. Every one of
those calls currently answers 404, so the dashboard plan card, the profile plan
badge, the check-in buttons, `AdminUsers` detail, `AdminPlans` and the mentor
client drill-down are dead in the browser.

## Actors

- Regular user: sees the plan overview, checks a routine in or out for today.
- Mentor: reads the routines of a client who currently grants consent.
- Administrator: lists/edits subscription plans, opens a user's detail, moves a
  user between plans, ends a mentor/client pairing.

## Scope

1. Persist subscription plans (`subscription_plans`) and a user's plan code
   (`users.plan_code`, `free`/`pro`).
2. Persist daily check-ins (`routine_check_ins`) with one row per routine per
   the user's local calendar day, enforced by a unique constraint.
3. `GET /api/v1/plans` — the caller's plan, active routine count and the
   catalogue.
4. `POST`/`DELETE /api/v1/routines/{id}/check-in` — idempotent per local day.
5. Routine payloads gain `checked_in_today`, `streak`, `total_checkins`.
6. `GET /api/v1/mentors/clients/{id}/routines` — consent-checked.
7. `GET /api/v1/admin/users/{id}`, `POST /api/v1/admin/users/{id}/plan`.
8. `POST /api/v1/admin/mentors/unassign`.
9. `GET /api/v1/admin/plans`, `PUT /api/v1/admin/plans/{id}` (audited).
10. Enforce `max_routines` of the caller's plan when creating a routine.

## Non-goals

- Payments/billing. Plans are administratively assigned; no gateway.
- Gating mentor access behind `mentor_access` (the plan flag is exposed and
  editable, but selecting a mentor is unchanged so existing consent flows and
  their tests keep their current behaviour). Tracked as a follow-up.
- The Node mock server, `server.ts` and `bun.lock` from the ZIP: not imported.
- New UI. The existing AI Studio frontend already renders these features.

## Business rules

- A check-in's `local_date` is derived from the user's stored IANA time zone at
  the moment of check-in; the zone is snapshotted on the row.
- Uniqueness is `(routine_id, local_date)` in the database, not application-only.
  A repeat POST is idempotent and returns the same state; a repeat DELETE is a
  no-op.
- `streak` counts consecutive local days ending today (or yesterday when today
  is not yet checked) using stored `local_date` values.
- A plan with `max_routines = NULL` means unlimited; a missing plan row also
  means unlimited, so seeded/pre-existing accounts never lose access.
- User plan changes and plan edits append `audit` entries to `system_logs`.
- A mentor may read a client's routines only while an active (`revoked_at IS
  NULL`) grant exists; otherwise 403 `MENTOR_ACCESS_DENIED`.
- Admins cannot change their own plan (`CANNOT_TARGET_SELF`).

## API behaviour

| Method | Path | Auth | Result |
| --- | --- | --- | --- |
| GET | `/api/v1/plans` | user | `{current_plan, active_routines_count, plans[]}` |
| POST | `/api/v1/routines/{id}/check-in` | owner | routine + stats |
| DELETE | `/api/v1/routines/{id}/check-in` | owner | routine + stats |
| GET | `/api/v1/mentors/clients/{id}/routines` | mentor + consent | `{items,total}` |
| GET | `/api/v1/admin/plans` | admin | `{items,total}` with `subscribers_count` |
| PUT | `/api/v1/admin/plans/{id}` | admin | updated plan |
| GET | `/api/v1/admin/users/{id}` | admin | `{user,routines,mentor}` |
| POST | `/api/v1/admin/users/{id}/plan` | admin | updated user |
| POST | `/api/v1/admin/mentors/unassign` | admin | 204, grant revoked |

Routine creation over the limit returns 403 `PLAN_LIMIT_REACHED`.

## Data impact

- New table `subscription_plans` seeded with `free` (5 routines, no mentor
  access) and `pro` (unlimited, mentor access).
- New table `routine_check_ins`, unique `(routine_id, local_date)`.
- New column `users.plan_code` defaulting to `free`; existing rows are kept.
- Existing routines/users are untouched; the migration only adds.

## Security and privacy

- Every endpoint is owner-scoped or role-gated server-side; check-ins resolve
  the routine through the owner filter, so a foreign id is 404.
- Mentor access re-checks the active grant on each request.
- Plan changes are audited; plan codes are validated against the catalogue.

## Acceptance criteria

1. `pytest` green, including new tests for check-in idempotency, streak across a
   time-zone boundary, plan limit rejection, mentor consent denial, admin plan
   edits and unassignment.
2. `npm run type-check` green in `frontend/`.
3. Alembic `upgrade head` applies to `backend/dev.db` without losing rows and
   `downgrade` reverses it.
