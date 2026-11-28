# F-038 — Implementation plan

## Approach

Keep the existing role mapping in `frontend/src/shared/utils/paths.ts`
(`panelPath`), which already returns `/admin` for `admin` and `/dashboard`
otherwise. The login page's special case for the mentor selector is removed, so
the page delegates the whole decision to that one function.

**ADR:** none required. The change touches no boundary, data model, security
control, deployment or dependency; it only removes a UI branch.

## Ordered steps (TDD)

1. **RED** — `frontend/src/views/__tests__/LoginPage.spec.ts`:
   - the mentor-selected login asserts `router.push('/dashboard')`;
   - a mentor account is asserted to never be sent to `/admin`.
   `frontend/src/stores/__tests__/auth.spec.ts`: `login()` keeps the server-owned
   `role` (`admin`) in the store after `/auth/me`.
2. **GREEN** — `frontend/src/views/LoginPage.vue`: replace
   `role.value === 'mentor' ? '/mentor' : panelPath(user.role)` with
   `panelPath(user.role)` and document the rule.
3. **REFACTOR** — no other extraction; the mapping already lives in `paths.ts`.

## Files

- `frontend/src/views/LoginPage.vue` — redirect branch.
- `frontend/src/views/__tests__/LoginPage.spec.ts` — redirect expectations.
- `frontend/src/stores/__tests__/auth.spec.ts` — role persistence assertion.
- `Task-List.md` — F-038 row and change log.

## Documentation

- This SPEC/PLAN pair.
- `Task-List.md` change log entry for 2026-11-28.

## Completion checks

- `cd frontend && npm run test:unit`
- `cd frontend && npm run type-check`
- `cd frontend && npm run lint`

No backend, migration or rollback work: the API contract and database are
untouched. Reverting is the deletion of one conditional.

## Follow-ups

- If mentors should land directly in their workspace again, add a single
  `mentorPath` rule inside `panelPath` (one line) instead of a page-level branch.
