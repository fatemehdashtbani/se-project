# F-042 — Implementation plan

## Approach

Reuse the admin panel's palette rather than inventing a second one: the app
declares `--panel-*` tokens that mirror `--admin-*` (and a unit test pins the
shared values), the two shells bind them inline from `appThemeStyle(theme)`, and
one stylesheet consumes them. The dashboard's markup is restyled to semantic
`app-*` classes so surfaces and buttons read from tokens instead of literal grey
and blue utilities; inside `.app-shell` the `slate` scale is remapped, which
repaints nested components without touching them.

**ADR:** none. No data model, API, boundary, security or dependency change; this
is presentation only, and the theme mechanism already exists (F-032/F-040).

## Ordered steps (TDD)

1. **RED**
   - `frontend/src/shared/__tests__/appTheme.spec.ts`: both palettes declare the
     same token set; accent/background/surface/text/border equal the admin
     palette; night surfaces are dark and light ones bright; `appThemeStyle()`
     returns a copy.
   - `frontend/src/components/__tests__/AuthLayout.spec.ts`: the shell carries
     `app-shell` and the palette variables; the page splits into a two-thirds
     artwork column (first child, right in RTL) and a one-third form column;
     the artwork filling its top band (phones) / column height (laptops) with
     `object-cover`; an artwork band pinned with `sticky` on phones plus a fixed
     blurred copy behind the frosted sheet; the login sheet docked under the
     band with its rounded top corners over the picture; brand, heading, tagline
     and slot are present; the title block is optional.
   - `frontend/src/views/__tests__/DashboardPage.spec.ts`: the shell and header
     use the panel theme (`app-shell` + palette variables, `app-header`).
2. **GREEN**
   - `frontend/src/shared/appTheme.ts`: light/dark token maps and
     `appThemeStyle()`.
   - `frontend/src/assets/styles/app.css`: shell, cards, items, inputs, buttons,
     pills, alerts, list dividers, slate remap and the `.auth-panel` field rules.
   - `frontend/src/main.ts`: import `app.css` after `admin.css`.
   - `frontend/src/components/AuthLayout.vue`: two-thirds artwork column
     (full page height at laptop width, a top band on phones), tagline, the
     one-third form column whose sheet is an inset card, palette binding.
   - `frontend/src/views/DashboardPage.vue`: purple header/sections/cards,
     `app-*` buttons and inputs; logic unchanged.
3. **REFACTOR** — remove leftover literal slate/blue utilities in the dashboard
   after the first green run.

## Files

- `frontend/src/shared/appTheme.ts`
- `frontend/src/assets/styles/app.css`, `frontend/src/main.ts`
- `frontend/src/components/AuthLayout.vue`
- `frontend/src/views/DashboardPage.vue`
- `frontend/src/shared/__tests__/appTheme.spec.ts`,
  `frontend/src/components/__tests__/AuthLayout.spec.ts`,
  `frontend/src/views/__tests__/DashboardPage.spec.ts`
- `Task-List.md`

## Migration / rollback

No migration. Rollback is restoring the previous `AuthLayout.vue` and
`DashboardPage.vue` and removing `appTheme.ts`, `app.css` and its import.

## Completion checks

- `cd frontend && npx vitest run`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`
- Visual check of `/login` and `/dashboard` in both themes.

## Limitations / follow-ups

- Automated tests assert the palette contract, the shell binding and the artwork
  classes, not the rendered pixels; the screens were reviewed in a browser.
- `BottomNav` and the checklist/calendar/notes/profile pages still use the grey
  language; a follow-up can move them onto the same tokens.
