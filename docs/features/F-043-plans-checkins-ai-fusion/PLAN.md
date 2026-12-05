# F-043 — Implementation plan

## Decisions

- No ADR: the tables follow ADR-0003 (day-level uniqueness, portable unique
  constraint) and ADR-0009 (server-side plan limits). No new boundary,
  consistency model or dependency is introduced.
- The ZIP's Node server is treated as a specification only. Nothing from
  `server/`, `server.ts`, `bun.lock` or its root `package.json` is imported.
- `users.plan_code` is a plain string (not an FK to `subscription_plans.code`) so
  a deleted/renamed plan row can never orphan an account; services validate the
  code against the catalogue.

## Steps (tests first)

1. `backend/tests/api/test_plans.py` — plan overview shape, `PLAN_LIMIT_REACHED`
   after the fifth free routine, admin list/update + audit row.
2. `backend/tests/api/test_checkins.py` — create, idempotent repeat, undo,
   foreign routine 404, streak/total stats, local-date boundary for
   `Asia/Tehran` versus UTC, admin user detail carries the stats.
3. `backend/tests/api/test_mentor_client_routines.py` — consent grant allows the
   read, revoking it returns 403, a regular user gets 403, admin unassign ends
   the pairing.
4. `backend/app/infrastructure/db/models.py` — `SubscriptionPlan`,
   `RoutineCheckIn`, `User.plan_code`.
5. `backend/alembic/versions/9d3f1a7b2c5e_add_plans_and_checkins.py` — create
   both tables, add the column with `server_default='free'`, seed `free`/`pro`,
   reversible downgrade.
6. `backend/app/schemas/plan.py` + additions to `schemas/routine.py`,
   `schemas/admin.py`, `schemas/mentor.py`.
7. `backend/app/services/plans.py` — catalogue, overview, quota, admin update.
8. `backend/app/services/checkins.py` — local-date resolution, batch stats,
   idempotent check-in/undo.
9. Routes: `plans.py`, check-in routes in `routines.py`, client routines in
   `mentors.py`, plan/user/unassign routes in `admin.py`; register the new
   router in `app/main.py`.
10. Frontend: no code change expected — the AI Studio stores already call these
    paths; verify by type-check and by the existing store tests.

## Migration and rollback

- Upgrade only adds objects; `users.plan_code` has a server default so existing
  rows backfill to `free`.
- Downgrade drops the unique constraint, both tables and the column.
- Apply to `backend/dev.db` after copying it to a backup path; verify row counts
  of `users`/`routines` before and after.

## Completion checks

- `cd backend && .venv/Scripts/python.exe -m pytest -q`
- `cd backend && .venv/Scripts/python.exe -m alembic upgrade head` on `dev.db`
- `cd frontend && npm run type-check && npm run test:unit`
- Task-List entry updated with the outcome.
