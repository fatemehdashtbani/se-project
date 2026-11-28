# F-040 — Implementation plan

## Approach

Keep the single global theme source (`data-theme` on `<html>`) and move the admin
palette into a typed token module that the shell applies as CSS custom
properties. Structural CSS keeps consuming `var(--admin-*)`, so components need
almost no edits. Element Plus night surfaces are applied by the theme module on
the document root, which also reaches teleported dialogs.

**ADR:** none required. No data, boundary, security or dependency change.

## Ordered steps (TDD)

1. **RED**
   - `frontend/src/shared/__tests__/adminTheme.spec.ts`: both palettes declare
     the same token set (≥15 tokens); night surfaces/text differ from the light
     ones; night backgrounds have low relative luminance; the light palette stays
     white/purple; `adminThemeStyle()` returns a copy.
   - `frontend/src/shared/__tests__/theme.spec.ts`: `applyTheme('dark')` sets
     `--el-bg-color`/`--el-fill-color-blank` on the root and
     `applyTheme('light')` removes them.
   - `frontend/src/components/__tests__/AdminLayout.spec.ts`: the shell carries
     the palette variables in its inline style.
2. **GREEN**
   - `frontend/src/shared/adminTheme.ts`: light and dark token maps and
     `adminThemeStyle()`.
   - `frontend/src/shared/theme.ts`: `ELEMENT_DARK_VARS` applied/removed in
     `applyTheme`.
   - `frontend/src/components/AdminLayout.vue`: `:style="themeStyle"` on the
     shell and the `.admin-header` class on the header.
   - `frontend/src/assets/styles/admin.css`: palette blocks removed (tokens now
     come from the module), structural rules read the tokens, dark-scoped
     overrides for the violet utilities used by admin views.
   - `frontend/src/assets/styles/main.css` + `DashboardPage.vue`: readable violet
     chip in both palettes.
3. **REFACTOR** — unused tokens removed after the first green run.

## Files

- `frontend/src/shared/adminTheme.ts`, `frontend/src/shared/theme.ts`
- `frontend/src/components/AdminLayout.vue`
- `frontend/src/assets/styles/admin.css`, `frontend/src/assets/styles/main.css`
- `frontend/src/views/DashboardPage.vue`
- `frontend/src/shared/__tests__/adminTheme.spec.ts`,
  `frontend/src/shared/__tests__/theme.spec.ts`,
  `frontend/src/components/__tests__/AdminLayout.spec.ts`
- `Task-List.md`

## Migration / rollback

No migration. Rollback is restoring the previous `admin.css` and removing the
style binding, token module and theme-module variables.

## Completion checks

- `cd frontend && npm run test:unit`
- `cd frontend && npm run type-check`
- `cd frontend && npm run lint`
- Manual check on `/admin` with both themes (requires an administrator session).

## Limitations / follow-ups

- Automated tests assert the palette contract and the binding, not the rendered
  pixels; the result must be reviewed in a browser with an administrator
  account.
- If Element Plus gains a supported dark class integration later, the
  hand-written `--el-*` night values should move to that mechanism.
