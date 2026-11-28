# F-039 — Published routine templates on the user dashboard

## Problem

An administrator can create routine templates in the admin panel (F-037,
`/api/v1/admin/templates`), but those templates only ever reach the admin
catalogue. A user opening `/dashboard` sees nothing an administrator published,
so the "قالب‌های آماده" section of the panel produced content that no account
could read.

## Actors

- Regular user (`role = "user"`) on the dashboard home page.
- Administrator who creates and publishes a template in `/admin/content`.

## Scope

1. New authenticated endpoint `GET /api/v1/templates` returning **only**
   templates whose `is_published` is true, newest first.
2. New Pinia `useTemplateStore` calling that endpoint (`fetchPublished()`).
3. A `قالب‌های آماده` section on `/dashboard` listing each published template
   with its title, description, category chip and duration in Persian digits.

## Non-goals

- No adoption of a template into the user's routines (no "use this template"
  button); this change only shows what the administrator published.
- No change to the admin CRUD, its schemas or its authorization.
- Drafts, categories CRUD and broadcasts stay admin-only.

## Business rules

- A draft (`is_published = false`) is never returned by `/api/v1/templates`,
  whatever the caller's role.
- The endpoint requires an authenticated session (`UNAUTHORIZED` 401 otherwise);
  it is not public because the dashboard is behind the login guard.
- A failed template request must not hide the routines, tools or mentor
  sections: the dashboard renders without the catalogue.
- The section is hidden when nothing is published, instead of showing an empty
  box.

## Data impact

None. `routine_templates` already exists (migration `b3c1d7e9a2f4`, F-037); this
feature reads it through a filtered query.

## Acceptance criteria

- Guest `GET /api/v1/templates` → 401 `UNAUTHORIZED`.
- A signed-in user receives every published template and no draft, ordered by
  `created_at` descending; each item exposes `id`, `title`, `description`,
  `category`, `duration_days`, `is_published`, `created_at`, `updated_at`.
- Dashboard shows the published template's title, description, category and
  `۳۰ روز`-style duration.
- With no published templates the dashboard contains no `قالب‌های آماده` block.
