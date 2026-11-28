# F-040 — Dark and light themes for the whole admin panel

## Problem

The shared theme switch (`frontend/src/shared/theme.ts`, `ThemeToggle.vue`,
`data-theme` on `<html>`) repaints the public application because every slate
colour is a CSS custom property. The admin panel (F-037) was built separately
with literal violet/white values in `admin.css` and Tailwind utilities such as
`text-violet-900` and `bg-white/90`. Switching the theme therefore changed only
the sidebar menu's surroundings; the header, cards, statistics, tables, dialogs,
form controls and log viewer stayed white.

## Actors

- Platform administrator using `/admin` with either theme selected.

## Scope

1. `frontend/src/shared/adminTheme.ts` declares the panel's palette for both
   themes as `--admin-*` tokens: page background, surface, text, heading, muted
   text, borders, icon chip, header, table colours, sidebar gradient and active
   item.
2. `AdminLayout` applies `adminThemeStyle(theme)` as an inline style on
   `.admin-shell`, so every section reads from the same tokens.
3. `theme.ts` sets Element Plus surface variables (`--el-bg-color`,
   `--el-bg-color-overlay`, `--el-text-color-*`, `--el-border-color*`,
   `--el-fill-color*`, `--el-mask-color`) on the document root in dark mode and
   removes them in light mode, because `el-dialog`, `el-message-box` and
   `ElMessage` teleport outside `.admin-shell`.
4. The literal Tailwind violet utilities used by admin views get night
   equivalents scoped to `[data-theme='dark'] .admin-shell`.
5. The public dashboard's template-category chip uses a violet that reads on
   both palettes.

## Non-goals

- No change to the public application palette, which already switches.
- No change to routes, data or permissions.
- No second, admin-only theme switch: the single global `ThemeToggle` keeps
  driving both areas.

## Business rules

- Both palettes must declare the same `--admin-*` token set; adding a surface in
  one palette without the other is a defect.
- Night surfaces must be dark (low luminance) and light surfaces white/bright.
- The purple accent stays purple in both palettes; only surfaces and text flip.
- The default theme stays `dark`, so the panel opens at night unless the
  administrator chose light.

## Acceptance criteria

- In dark mode every admin section (dashboard cards, users table, mentors,
  content, system/logs) has a dark background, light text and a dark table
  header; in light mode it keeps the current white/purple look.
- Dialogs opened from `/admin/content` and the broadcast form render on a dark
  surface in dark mode.
- Unit tests fail if a token is missing from either palette, if a night surface
  is not actually dark, or if the Element Plus root variables disappear in dark
  mode.
- The admin shell is rendered with the palette variables bound to its style.
