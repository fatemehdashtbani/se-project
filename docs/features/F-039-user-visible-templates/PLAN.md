# F-039 — Implementation plan

## Approach

Reuse the F-037 `RoutineTemplate` model and its `TemplateResponse` /
`TemplateListResponse` schemas. A new read-only route exposes the published
subset to signed-in users; the dashboard fetches it through a small dedicated
store and renders a fourth dashboard section.

**ADR:** none required. No new table, no new dependency, no change to an
existing authorization rule; the new endpoint only narrows what an
already-authenticated caller may read.

## Ordered steps (TDD)

1. **RED**
   - `backend/tests/api/test_templates.py`: guest → 401; published-only,
     newest-first listing with the exact response keys; empty catalogue.
   - `frontend/src/stores/__tests__/templates.spec.ts`: `fetchPublished()` loads
     `/api/v1/templates`; a failure keeps the list and resets `isLoading`.
   - `frontend/src/views/__tests__/DashboardPage.spec.ts`: the fetch happens on
     mount, the card renders title/description/category/`۳۰ روز`, the block is
     absent when the catalogue is empty and when the request fails.
2. **GREEN**
   - `app/services/admin.py`: `list_published_templates(session)` — filtered by
     `is_published`, ordered by `created_at desc`.
   - `app/api/routes/templates.py`: `GET /api/v1/templates` behind
     `get_current_user`; registered in `app/main.py`.
   - `frontend/src/stores/templates.ts`: `useTemplateStore.fetchPublished()`.
   - `frontend/src/views/DashboardPage.vue`: `قالب‌های آماده` section after
     «روتین‌های من», loaded in `onMounted` with a swallowed failure.
3. **REFACTOR** — none; the section is markup only.

## Files

- `backend/app/services/admin.py`, `backend/app/api/routes/templates.py`,
  `backend/app/main.py`.
- `backend/tests/api/test_templates.py`.
- `frontend/src/stores/templates.ts`,
  `frontend/src/stores/__tests__/templates.spec.ts`,
  `frontend/src/views/DashboardPage.vue`,
  `frontend/src/views/__tests__/DashboardPage.spec.ts`.
- `Task-List.md`.

## Migration / rollback

No migration. Rollback is deleting the route, the service function, the store,
the dashboard section and the two test files.

## Completion checks

- `cd backend && .venv/Scripts/python.exe -m pytest -q`
- `cd frontend && npm run test:unit`
- `cd frontend && npm run type-check`
- `cd frontend && npm run lint`

## Follow-ups

- Adopting a template as a routine (one click) would be a separate feature with
  its own SPEC, since it writes user-owned data.
