# F-038 — Role-based redirect after login

## Problem

The login page sent a visitor who selected «مربی» to `/mentor` and everyone else
through `panelPath(role)`. Two destinations for one decision made the flow hard to
follow and meant the server-owned role only decided *some* of the landing pages.
An administrator therefore depended on a branch that the role selector could
bypass in appearance, and the rule "admin → `/admin`, everyone else → `/dashboard`"
(FR-F030-001/002) was no longer expressed in one place on the login screen.

## Actors

- Regular user (`role = "user"`), mentor (`role = "mentor"`), administrator
  (`role = "admin"`).
- Signed-out visitor on `/login`.

## Scope

1. After a successful `POST /api/v1/auth/login` + `GET /api/v1/auth/me`, the page
   reads the server-owned `user.role` from the Pinia auth store.
2. `role === "admin"` → `router.push('/admin')`.
3. Any other role (user or mentor) → `router.push('/dashboard')`.
4. The identity, including `role`, stays in `useAuthStore.user`; the existing
   router `beforeEach` guard (`requiresAuth`, `requiresRole`) reads it unchanged.

## Non-goals

- No change to the login form's role selector or to its
  `نقش انتخاب شده با نقش واقعی حساب یکی نیست` validation.
- No change to server-side authorization: the guard remains navigation-only and
  every `/api/v1/admin` call is still gated by `require_role("admin")`.
- No persistence of the user object in `localStorage`.

## Business rules

- The destination is decided only by `user.role`, never by the selector the
  visitor clicked; the selector still refuses a login whose server role
  contradicts it.
- Both admin and non-admin destinations come from the single mapping
  `panelPath(role)` so login, registration and the 403 page cannot drift.
- A failed login or a role mismatch leaves no session and no navigation.

## UI behavior

- Admin signs in (through «کاربر», the only non-mentor option) → `/admin`.
- Mentor signs in, whichever selector option is valid → `/dashboard`; the
  dashboard renders the «میز کار مربی» link to `/mentor` for mentors.
- User signs in → `/dashboard`.

## Data impact

None: no schema, API or migration change.

## Security and privacy

The browser stores the role only to route navigation and to render role-specific
UI. Every privileged request is authorized server-side, so a tampered store can
produce a 403 page but never an authorized admin action.

## Acceptance criteria

- `LoginPage` calls `router.push('/admin')` when `authStore.user.role === 'admin'`.
- `LoginPage` calls `router.push('/dashboard')` for `user` and for `mentor`.
- The auth store keeps the authenticated `role` from `/auth/me` after `login()`.
- A role mismatch still shows the Persian error, logs out, and does not navigate.
- Existing guard tests keep passing: guests → `/login`, non-admin on `/admin` →
  `/forbidden`, admin on `/admin` → `/admin`.
