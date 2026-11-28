# F-041 — Implementation plan

## Approach

Adoption is server-owned state: a new table binds a user to a published template
and to the routine created from it, and the unique `(user_id, template_id)` pair
makes the action idempotent. The dashboard store gains `adoptions`,
`fetchAdoptions()` and `adoptTemplate()`; the template card owns the button and
the confirmation message, and a second section lists what was used.

**ADR:** the new table follows the existing row-per-entity pattern and adds no
new boundary or dependency, so no ADR is required. The adoption is deliberately
user-owned history (template title snapshot, `SET NULL` foreign keys).

## Ordered steps (TDD)

1. **RED**
   - `backend/tests/api/test_template_adoptions.py`: 401 for guests; activation
     creates the routine and the adoption; second call is idempotent; draft and
     unknown templates answer 404 and create nothing; adoptions are private.
   - `frontend/src/stores/__tests__/templates.spec.ts`: adoptions load, adoption
     POSTs and refreshes the list, failure surfaces and `isAdopted()` answers
     from the loaded list.
   - `frontend/src/views/__tests__/DashboardPage.spec.ts`: button inside the
     card; click calls the store and shows the Persian confirmation; failure
     shows the error only; the used list renders; an activated template shows
     «فعال شد» instead of the button.
2. **GREEN**
   - `models.py`: `RoutineTemplateAdoption`; migration `c2d5e8a1f3b7`.
   - `app/schemas/templates.py`, `app/services/template_adoptions.py`,
     `app/api/routes/templates.py` (`GET /adoptions`, `POST /{id}/use`).
   - `stores/templates.ts`: adoption state, `fetchAdoptions`, `adoptTemplate`,
     `isAdopted`.
   - `DashboardPage.vue`: button/marker, success and error notices, adoptions
     list, routine refresh.
3. **REFACTOR** — the backend test helper registers once and logs in afterwards,
   so ownership tests can switch accounts.

## Migration / rollback

`alembic upgrade head` adds `routine_template_adoptions` with its two indexes and
the unique pair; `downgrade()` drops them. Rollback of the feature deletes the
route, service, store actions and the dashboard markup.

## Files

- `backend/app/infrastructure/db/models.py`,
  `backend/app/schemas/templates.py`,
  `backend/app/services/template_adoptions.py`,
  `backend/app/api/routes/templates.py`,
  `backend/alembic/versions/c2d5e8a1f3b7_add_template_adoptions.py`,
  `backend/tests/api/test_template_adoptions.py`.
- `frontend/src/stores/templates.ts`,
  `frontend/src/stores/__tests__/templates.spec.ts`,
  `frontend/src/views/DashboardPage.vue`,
  `frontend/src/views/__tests__/DashboardPage.spec.ts`.
- `Task-List.md`.

## Completion checks

- `cd backend && .venv/Scripts/python.exe -m pytest -q`
- `cd backend && .venv/Scripts/python.exe -m alembic upgrade head`
- `cd frontend && npm run test:unit`
- `cd frontend && npm run type-check`
- `cd frontend && npm run lint`

## Follow-ups

- An "unuse"/remove action and plan-limit checks (active routine count) belong to
  a separate feature.
- Live click-through with a real account was not performed (no credentials);
  the flow is covered by API and component tests.
