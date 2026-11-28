# F-041 — Activating a published template from the dashboard

## Problem

F-039 shows the administrator's published templates on `/dashboard`, but only as
read-only cards: a user cannot use a template, and there is no record of which
templates a user has already activated.

## Actors

- Regular user on `/dashboard`.
- Administrator who publishes or later deletes a template.

## Scope

1. A «استفاده از این قالب» button inside each template card, next to the
   template's duration.
2. `POST /api/v1/templates/{template_id}/use` activates the template for the
   caller: it creates a routine from the template (title + description) and
   records the adoption. Activating the same template twice is idempotent and
   creates no second routine.
3. `GET /api/v1/templates/adoptions` lists the caller's activated templates,
   newest first, each with the template title and activation time.
4. After a successful activation the dashboard confirms with
   «قالب «…» برای شما فعال شد.», refreshes «روتین‌های من», marks that card as
   «فعال شد» and adds a «قالب‌های استفاده‌شده» list.
5. A failure shows «فعال‌سازی قالب ناموفق بود.» and never a success message.

## Non-goals

- No scheduling, check-in or plan-limit behaviour is added to the created
  routine; it is a normal routine the user can edit or delete.
- No un-adopt/removal action in this feature.
- No change to the admin catalogue.

## Business rules

- Only published templates can be activated; a draft or unknown id answers
  404 `TEMPLATE_NOT_FOUND` (the two cases are indistinguishable on purpose).
- Adoption is scoped to the signed-in user; another account never sees or
  duplicates it.
- The `(user_id, template_id)` pair is unique at database level, so concurrent
  or repeated requests cannot create two routines.
- The adoption stores a snapshot of the template title, so the user's list stays
  readable after an administrator deletes the template; the template foreign key
  is `SET NULL` on delete.
- Adoptions and the routines they create belong to the user, not to the
  template; deleting the template does not delete the user's routine.

## Data impact

New table `routine_template_adoptions`
(`id`, `user_id`, `template_id` nullable, `routine_id` nullable,
`template_title`, `created_at`), unique `(user_id, template_id)`, migration
`c2d5e8a1f3b7` (down: `b3c1d7e9a2f4`).

## Acceptance criteria

- Guest calls to both endpoints → 401 `UNAUTHORIZED`.
- First activation → 200 with `id`, `template_id`, `template_title`,
  `routine_id`, `created_at`; the routine appears in `GET /api/v1/routines`.
- Second activation → same adoption id, one routine, one adoption row.
- Draft or unknown template → 404 `TEMPLATE_NOT_FOUND`, no routine created.
- `/dashboard` shows the activation button inside the card, the confirmation
  message after clicking, the «فعال شد» marker afterwards and the
  «قالب‌های استفاده‌شده» list with the template title and activation date.
