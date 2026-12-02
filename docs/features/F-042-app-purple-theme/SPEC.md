# F-042 — Purple panel theme for the auth screens and the user dashboard

## Problem

The admin panel (`/admin`, F-037/F-040) presents one deliberate visual language:
a purple palette, white cards with soft lavender borders, a violet accent and a
night palette for the shared theme switch. The signed-in user area and the auth
screens still use the grey `slate` language and a blue accent, so the product
looks like two unrelated applications. The login screen additionally showed the
artwork only in a side column instead of using it as the page itself.

## Actors

- Visitor signing in or registering.
- Signed-in user on `/dashboard`.

## Scope

1. `frontend/src/shared/appTheme.ts` declares the app palette for both themes as
   `--panel-*` tokens. The values are the admin panel's (F-040): same accent,
   page background, surface, text, heading, muted text and borders.
2. `AuthLayout` and `DashboardPage` apply `appThemeStyle(theme)` as an inline
   style on a `.app-shell` element, so the existing global `ThemeToggle`
   repaints both screens exactly like `/admin`.
3. `frontend/src/assets/styles/app.css` consumes the tokens: shell background,
   headings, cards, list items, inputs, buttons, pills and alert states.
   Inside `.app-shell` the Tailwind `slate` custom properties are remapped to
   the purple scale, so components rendered inside the dashboard (mentor
   sections, dividers, muted labels) follow the palette too.
4. The auth page is split in two: the artwork takes two thirds of the page on
   the right and the login card one third on the left. The four auth pages keep
   their markup, and the palette reaches their fields and links through
   `.auth-panel` rules.
5. The login artwork (`/login-bg.webp`) fills its two-thirds column to the full
   viewport height (`h-full w-full object-cover`); on phones it becomes a
   full-width band across the top of the page (about a third of the viewport
   height) instead of the page background.
6. On phones the artwork band is pinned to the top of the viewport (`sticky`),
   so scrolling moves only the login sheet, which rides up over the picture;
   the band keeps its whole, uncropped frame at every scroll position.
7. The login sheet is docked under the artwork band on phones, with its own
   gradient panel surface and rounded top corners riding a few pixels over the
   picture, so the artwork shows through the corners. At laptop width the same
   surface becomes an inset, rounded card filling the left third. On phones the
   sheet is frosted glass over a fixed, blurred copy of the artwork behind it,
   so the area under the card is a soft focus of the same picture while the
   sharp banner stays pinned above; the laptop card stays opaque.

## Non-goals

- No change to routes, data, permissions, consent or plan limits.
- No change to the admin panel, which already uses this palette.
- No redesign of `BottomNav`, the checklist/calendar/notes/profile pages or the
  mentor workspace; they keep their current surface styling.
- No second theme switch: the global `ThemeToggle` remains the only control.

## Business rules

- Both palettes must declare the same `--panel-*` token set.
- The accent, page background, surface, text, heading, muted text and border
  tokens must equal the admin panel's values, so the two areas stay in sync.
- Night surfaces must be dark and light surfaces white/lavender.
- The default theme stays `dark` (unchanged).
- Content must stay readable over the artwork: the login sheet is an opaque
  panel surface, so its text never sits directly on the picture.

## Acceptance criteria

- `/login`, `/register`, `/forgot-password` and `/reset-password` are split two
  thirds artwork (right) / one third card (left) at laptop widths, with the
  picture filling the full page height, the tagline over the artwork and the
  login sheet as an inset rounded card in the left column.
- On phones the picture is a top band of its own aspect ratio that stays fixed
  while the page scrolls, and the login sheet is docked under it, full width,
  with its rounded top corners over the picture; scrolling moves the sheet over
  the pinned picture instead of the picture off the screen.
- On phones the area behind the login sheet shows a fixed, blurred copy of the
  artwork seen through the translucent sheet, while the banner above stays
  sharp; at laptop width the card is opaque.
- `/dashboard` renders with the purple shell, white (light) / deep-purple (night)
  cards, violet primary buttons and lavender borders, in both themes.
- Fields, links and the primary button on the auth pages follow the palette in
  both themes.
- Unit tests fail if the app palette drifts from the admin palette, if a token is
  missing from either palette, if the night surfaces are not dark, if the
  two-thirds/one-third split changes, if the phone banner loses its sticky pin,
  if the blurred backdrop behind the phone sheet disappears, or if the artwork
  or the docked login sheet disappears.
- The dashboard's existing behaviour tests (routines, templates, mentor links,
  bottom navigation) still pass unchanged.
