# Task List

This file is the project-wide intake and delivery control. Every feature must be registered here before implementation. A task is not Ready until its `SPEC.md` and `PLAN.md` exist and are reviewed.

## Status definitions

- `Proposed` — captured, not yet specified.
- `Specifying` — SPEC/PLAN are being prepared.
- `Review` — awaiting product/architecture approval.
- `Ready` — approved and eligible for implementation.
- `In Progress` — implementation underway using TDD.
- `Blocked` — waiting for a dependency or decision.
- `In Review` — implementation complete, awaiting review/verification.
- `Done` — Definition of Done satisfied.
- `Deferred` — intentionally postponed with rationale.

## Priority definitions

- `P0` — release blocker, security, or core data integrity.
- `P1` — required for first usable release.
- `P2` — valuable, can follow initial release.
- `P3` — optional enhancement.

## Feature intake checklist

For every new feature:
- [ ] Assign a unique ID (`F-###`).
- [ ] Add the task below with priority, dependencies, status, and links.
- [ ] Create `docs/features/F-###-short-name/SPEC.md`.
- [ ] Create `docs/features/F-###-short-name/PLAN.md`.
- [ ] Define user/mentor/admin journey as applicable.
- [ ] Add testable acceptance criteria and edge cases.
- [ ] Identify data, API, authorization, consent, privacy, and operational impact.
- [ ] Create required ADR(s), or document why no ADR is needed.
- [ ] Review and approve before implementation.
- [ ] Implement Red → Green → Refactor.
- [ ] Update this list and the feature PLAN at completion.

## Initial project backlog

| ID | Feature / Workstream | Priority | Status | Dependencies | Specification | Plan |
|---|---|---:|---|---|---|---|
| F-001 | Repository foundation, tooling, configuration, CI | P0 | Done | — | `docs/features/F-001-foundation/SPEC.md` | `docs/features/F-001-foundation/PLAN.md` |
| F-002 | Login UI (mock auth) — Frontend only | P0 | Done | F-001 | `docs/features/F-002-identity/SPEC.md` | `docs/features/F-002-identity/PLAN.md` |
| F-003 | Role-based access control - User / Mentor / Admin | P0 | Done | F-019 | `docs/features/F-003-rbac/SPEC.md` | `docs/features/F-003-rbac/PLAN.md` |
| F-004 | User profile, onboarding, time-zone preference | P0 | Done | F-019 | `docs/features/F-004-profile/SPEC.md` | `docs/features/F-004-profile/PLAN.md` |
| F-005 | Routine CRUD — create, edit, archive, delete | P0 | Proposed | F-003, F-004 | `docs/features/F-005-routine-crud/SPEC.md` | `docs/features/F-005-routine-crud/PLAN.md` |
| F-006 | Routine scheduling — recurring patterns (daily/weekly/monthly) | P0 | Proposed | F-005 | `docs/features/F-006-routine-scheduling/SPEC.md` | `docs/features/F-006-routine-scheduling/PLAN.md` |
| F-007 | Check-in tracking — mark done/not done with optional note | P0 | Proposed | F-006 | `docs/features/F-007-check-in/SPEC.md` | `docs/features/F-007-check-in/PLAN.md` |
| F-008 | Dashboard, streaks, and analytics | P1 | Proposed | F-007 | `docs/features/F-008-dashboard/SPEC.md` | `docs/features/F-008-dashboard/PLAN.md` |
| F-009 | Reminders and notifications — email + Android push (FCM) | P1 | Proposed | F-007 | `docs/features/F-009-notifications/SPEC.md` | `docs/features/F-009-notifications/PLAN.md` |
| F-010 | Mentor discovery — browse and select a mentor | P1 | Proposed | F-003 | `docs/features/F-010-mentor-discovery/SPEC.md` | `docs/features/F-010-mentor-discovery/PLAN.md` |
| F-011 | Mentor access — consent-based, revocable | P0 | Proposed | F-003, F-005 | `docs/features/F-011-mentor-access/SPEC.md` | `docs/features/F-011-mentor-access/PLAN.md` |
| F-012 | Mentor messaging and comments | P1 | Proposed | F-011 | `docs/features/F-012-mentor-messaging/SPEC.md` | `docs/features/F-012-mentor-messaging/PLAN.md` |
| F-013 | Subscription plans (Free / Paid) and plan-limit enforcement | P1 | Proposed | F-003 | `docs/features/F-013-subscriptions/SPEC.md` | `docs/features/F-013-subscriptions/PLAN.md` |
| F-014 | Admin panel — user management, plan management, monitoring | P1 | Proposed | F-003, F-013 | `docs/features/F-014-admin/SPEC.md` | `docs/features/F-014-admin/PLAN.md` |
| F-015 | Android app — notifications, check-ins, routine viewing | P1 | Proposed | F-007, F-009 | `docs/features/F-015-android/SPEC.md` | `docs/features/F-015-android/PLAN.md` |
| F-016 | Team / group routines | P2 | Proposed | F-007 | `docs/features/F-016-team-routines/SPEC.md` | `docs/features/F-016-team-routines/PLAN.md` |
| F-017 | Production hardening — backup/restore, observability, security review | P0 | Proposed | F-001–F-014 | `docs/features/F-017-production-readiness/SPEC.md` | `docs/features/F-017-production-readiness/PLAN.md` |
| F-018 | Upgrade frontend dependencies (ESLint 9, Vitest 2) to resolve audit warnings | P2 | Proposed | — | — | — |
| F-019 | Identity Backend — Registration, JWT sessions (Hybrid), Argon2 | P0 | Done | F-001 | `docs/features/F-019-identity-backend/SPEC.md` | `docs/features/F-019-identity-backend/PLAN.md` |
| F-023 | Frontend Auth Integration - Pinia store, API client, login wiring, route guard | P0 | Done | F-002, F-019 | `docs/features/F-023-frontend-auth/SPEC.md` | `docs/features/F-023-frontend-auth/PLAN.md` |
| F-025 | Frontend registration UI - `/register` form with auto-login | P0 | Done | F-019, F-023 | `docs/features/F-025-register-ui/SPEC.md` | `docs/features/F-025-register-ui/PLAN.md` |
| F-026 | Auth UI redesign (split-screen, dark theme) and user profile fields | P0 | Done | F-019, F-025 | `docs/features/F-026-auth-redesign/SPEC.md` | `docs/features/F-026-auth-redesign/PLAN.md` |
| F-028 | Profile & dashboard polish (icon, greeting, editable profile, mock password change, back button) | P2 | Done | F-019, F-026 | `docs/features/F-028-profile-dashboard-polish/SPEC.md` | `docs/features/F-028-profile-dashboard-polish/PLAN.md` |
| F-029 | Fixed bottom navigation across authenticated pages and dedicated logout icon | P2 | Done | F-023, F-026 | `docs/features/F-029-bottom-navigation/SPEC.md` | `docs/features/F-029-bottom-navigation/PLAN.md` |
| F-005 | Routine CRUD - model, endpoints, ownership, store and dashboard UI | P1 | Done | F-019, F-003 | `docs/features/F-005-routine-crud/SPEC.md` | `docs/features/F-005-routine-crud/PLAN.md` |
| F-030 | Admin panel UI shell — role-gated RTL sidebar layout, 403 page, role-aware auth redirects (reference-based) | P1 | Done | F-003, F-023, F-029 | `docs/features/F-030-admin-panel-shell/SPEC.md` | `docs/features/F-030-admin-panel-shell/PLAN.md` |
| F-031 | Profile & password persistence — `PUT /api/v1/auth/me`, `PUT /api/v1/auth/me/password`, profile-page wiring | P0 | Done | F-004, F-019, F-028 | `docs/features/F-031-profile-persistence/SPEC.md` | `docs/features/F-031-profile-persistence/PLAN.md` |
| F-022 | Password reset email delivery — single-use hashed token, SMTP adapter, `/reset-password` page | P0 | Done | F-019 | `docs/features/F-022-password-reset/SPEC.md` | `docs/features/F-022-password-reset/PLAN.md` |
| F-032 | UI/UX corrections — light/dark theme toggle, wide two-column profile form, dashboard greeting, honest forgot-password notice | P2 | Done | F-026, F-028, F-031 | `docs/features/F-032-ui-ux-fixes/SPEC.md` | `docs/features/F-032-ui-ux-fixes/PLAN.md` |
| F-033 | Personal tools — checklist, Jalali calendar events, notes (API + pages, shared bottom-nav links) | P1 | Done | F-019, F-023, F-029 | `docs/features/F-033-personal-tools/SPEC.md` | `docs/features/F-033-personal-tools/PLAN.md` |
| F-034 | Calendar event time and same-day reminders | P1 | Done | F-033 | `docs/features/F-034-calendar-time-and-reminders/SPEC.md` | `docs/features/F-034-calendar-time-and-reminders/PLAN.md` |
| F-035 | Mentor collaboration — directory, consent grant, 1:1 chat, mentor programs adopted as routines (dashboard section + `/mentor`) | P1 | Done | F-003, F-019, F-023, F-005 | `docs/features/F-035-mentor-collaboration/SPEC.md` | `docs/features/F-035-mentor-collaboration/PLAN.md` |
| F-037 | Admin panel — dashboard, user controls, mentorship supervision, routine templates, habit categories, broadcasts and system logs (Element Plus, purple/white RTL) | P1 | In Review | F-003, F-019, F-030, F-035, F-036 | `docs/features/F-037-admin-panel/SPEC.md` | `docs/features/F-037-admin-panel/PLAN.md` |
| F-036 | Mentor application — `/become-a-mentor` request (expertise, biography, evidence) with pending status and admin approval that grants the mentor role | P1 | Done | F-003, F-019, F-023, F-035 | `docs/features/F-036-mentor-application/SPEC.md` | `docs/features/F-036-mentor-application/PLAN.md` |
| F-038 | Role-based redirect after login — admin → `/admin`, user/mentor → `/dashboard`, role kept in the Pinia store for the route guard | P1 | In Review | F-023, F-030, F-037 | `docs/features/F-038-role-based-login-redirect/SPEC.md` | `docs/features/F-038-role-based-login-redirect/PLAN.md` |
| F-039 | Published routine templates on the user dashboard — `GET /api/v1/templates` (published only) and a «قالب‌های آماده» dashboard section | P1 | In Review | F-005, F-023, F-037 | `docs/features/F-039-user-visible-templates/SPEC.md` | `docs/features/F-039-user-visible-templates/PLAN.md` |
| F-040 | Dark/light theme across the whole admin panel — tokenised surfaces, Element Plus night palette, scoped utility overrides | P2 | In Review | F-032, F-037 | `docs/features/F-040-admin-dark-mode/SPEC.md` | `docs/features/F-040-admin-dark-mode/PLAN.md` |
| F-041 | Activate a published template from the dashboard — use button, idempotent adoption creating a routine, «قالب‌های استفاده‌شده» list | P1 | In Review | F-005, F-039 | `docs/features/F-041-template-adoption/SPEC.md` | `docs/features/F-041-template-adoption/PLAN.md` |
| F-042 | Purple panel theme for the auth screens and the user dashboard — shared `--panel-*` tokens that mirror the admin palette, two-thirds login artwork with a blurred copy behind the one-third card | P2 | In Review | F-026, F-040 | `docs/features/F-042-app-purple-theme/SPEC.md` | `docs/features/F-042-app-purple-theme/PLAN.md` |
| F-043 | AI Studio fusion — subscription plans (`plan_code`, `subscription_plans`, `GET /api/v1/plans`, admin plan CRUD), daily check-ins with local-day uniqueness and streaks, mentor client routines, admin user detail/plan switch and mentor unassignment; plan-limit enforcement on routine creation | P1 | In Review | F-005, F-019, F-035, F-037 | `docs/features/F-043-plans-checkins-ai-fusion/SPEC.md` | `docs/features/F-043-plans-checkins-ai-fusion/PLAN.md` |

## Current sprint

No sprint has been committed yet. Select work only from tasks whose status is `Ready`.

## Change log

| Date | Change |
|---|---|
| 2026-11-29 | Project officially renamed from «روتین کده» to «روتین یار» (Routine Yar); the official `docs/SRS.md` was created and `docs/ARCHITECTURE.md` (SAD) updated with the implemented folder structure and database schema. |
| 2026-11-19 | Backlog corrected: F-002 retitled to "Login UI (mock auth) — Frontend only"; F-019 (Identity Backend) added as P0/Ready; F-003 and F-004 dependencies moved from F-002 to F-019. |
| 2026-11-19 | F-002 login UI implemented (TDD, 8 component tests) and marked Done; email-format validation added. Visual layout verification deferred to Playwright E2E in F-017. |
| 2026-11-19 | F-019 closed as Done (all 8 FRs implemented, 18 backend tests green); title corrected to drop the deferred Password Reset scope. F-023 (Frontend Auth Integration) added as P0/Approved with SPEC and PLAN. |
| 2026-11-20 | F-023 closed as Done: Pinia auth store, `fetch` client with error-envelope mapping, login/logout wiring, router guard, boot-time session hydration, and Persian error messages (25 frontend tests green, live smoke test through the Vite proxy). |
| 2026-11-20 | F-003 (RBAC) SPEC/PLAN approved and status moved to Approved; `/api/v1/healthz` alias added and logout redirect hardened against network failure. |
| 2026-11-20 | F-003 closed as Done: `require_role` (`Literal` role, `FORBIDDEN` 403), test-only admin router, `create_admin.py` promote-by-email script, and frontend `UserRole` union (8 backend RBAC/service tests; 27 backend and 26 frontend tests green). |
| 2026-11-22 | F-004 (Profile and Timezone UI) SPEC/PLAN approved; RED tests added for `authStore.updateTimezone()` and `ProfilePage.vue`. |
| 2026-11-22 | F-004 closed as Done: profile page with curated+injected IANA list, `updateTimezone` store action, guarded `/profile` route, Dashboard link, and Persian success/error messages (35 frontend tests green; timezone round-trip verified live through the Vite proxy). |
| 2026-11-22 | F-025 closed as Done: `/register` view with client validation and Persian errors, `authStore.register()` (register → login → me under one `isLoading` guard), public `/register` route, login↔register links, extracted `shared/utils/validation.ts`, and the first Playwright E2E suite covering register → dashboard → profile → timezone → reload → logout against a throwaway `e2e.db`. |
| 2026-11-24 | Mobile login (`identifier` = email or phone, case/space normalized, ambiguous phones rejected) and the mocked `POST /api/v1/auth/forgot-password` endpoint; dark-theme dashboard/profile with the profile icon, read-only profile fields, and a new `/forgot-password` page. Not yet covered by a dedicated F-### SPEC/PLAN. |
| 2026-11-23 | F-005 backend GREEN: routine schemas, owner-scoped service, and `/api/v1/routines` routes (create/list/get/partial update/soft delete, foreign ids → 404 `ROUTINE_NOT_FOUND`, paginated list). The 14 previously RED tests now pass; backend suite is 48 passed. Frontend store and dashboard UI remain for F-005. |
| 2026-11-23 | F-026 backfilled as Done: SPEC/PLAN written after the fact for the professor-requested auth redesign — `User` profile fields (`username`, `first_name`, `last_name`, `phone_number`) with migration `c7d18ab07c7d`, required registration fields, and the RTL split-screen dark auth layout (`AuthLayout.vue`). |
| 2026-11-24 | F-028 backfilled as Done: SPEC/PLAN recorded for the profile/dashboard polish (profile icon, dynamic greeting, editable profile, mock password change, dashboard back button). |
| 2026-11-24 | F-005 completed with `useRoutineStore` (fetch/create/delete through `/api/v1/routines`) and the dashboard routine list with Persian empty state, inline create form, and delete controls; frontend store/component tests added. |
| 2026-11-24 | F-029 closed as Done: shared fixed `BottomNav` on the dashboard and profile routes, dedicated `LogoutIcon`, and logout redirect tests. |
| 2026-11-24 | Dashboard header trimmed on request: the top-bar profile link and logout icon were removed (both actions remain available in the shared `BottomNav`); `DashboardPage` lost the now-unused router/icon imports and `handleLogout`, and `DashboardPage.spec.ts` asserts the header carries no controls (118 frontend tests, type-check and lint green). |
| 2026-11-24 | F-030 closed as Done: admin UI shell adapted from the reference project — role-gated `/admin` routes, RTL dark `AdminLayout`/`AdminSidebar`, placeholder admin pages, Persian 403 page, `panelPath` role-aware redirects on the existing Persian login/register pages. Backend admin management (F-014) remains out of scope. |
| 2026-11-19 | F-001 marked Done (scaffold, lint, type-check, and tests pass). F-002 login UI SPEC/PLAN approved and marked Ready. F-018 added to track remaining frontend dependency upgrades required to clear `npm audit` critical/high findings. |
| 2026-11-18 | Initial backlog and feature-intake workflow created (v2.0 — F-### IDs). |
| 2026-11-24 | F-031 closed as Done: the profile form and the password form were display-only; both now persist through new `PUT /api/v1/auth/me` and `PUT /api/v1/auth/me/password` endpoints (shared name/phone normalization, Argon2id re-hash, other refresh-token families revoked), with backend/service/component tests and a `INVALID_CURRENT_PASSWORD` Persian message. Forgot-password delivery and the admin panel remain unimplemented mocks (see the audit report in F-031). |
| 2026-11-24 | F-032 closed as Done: added a global dark/light theme toggle (top-left `mdi-theme-light-dark` icon, `localStorage` persistence, palette served from CSS variables so existing `slate` classes adapt), widened `/profile` to a two-column `sm:grid-cols-2` form that still stacks on mobile, removed the stale «به‌زودی نمایش داده می‌شوند» clause from the dashboard greeting, and replaced the forgot-password claim «لینک بازیابی ارسال شد» with an honest notice because email delivery (F-022) is still not implemented. |
| 2026-11-24 | F-022 closed as Done: `POST /api/v1/auth/forgot-password` now emails a single-use, hashed, 30-minute reset link through a configurable SMTP adapter (failing delivery returns `EMAIL_DELIVERY_FAILED` instead of claiming success), the new `POST /api/v1/auth/reset-password` re-hashes the password and revokes every session, and `/reset-password` completes the flow with the «درخواست بازیابی ثبت شد، ایمیل خود را بررسی کنید» confirmation. Real delivery still requires SMTP credentials in `backend/.env`. |
| 2026-11-24 | Profile header trimmed on request: the top back-to-dashboard home icon was removed (the shared `BottomNav` still navigates to the dashboard); `ProfilePage` lost the now-unused `HomeIcon` import, `ProfilePage.spec.ts` asserts the header carries no back control, and the Playwright logout step now uses the bottom-navigation logout button. |
| 2026-11-25 | «مرا به خاطر بسپار» actually implemented: `LoginRequest.remember_me` now decides whether the session cookies carry a `Max-Age` (persistent, 14 days) or end with the browser, `/auth/refresh` keeps that lifetime via the `remember_session` cookie, and the frontend retries a 401 once after `POST /auth/refresh` so an expired 15-minute access token no longer bounces a remembered user to the login form. The login page also remembers only the identifier (never the password) when the box is checked. 79 backend and 139 frontend tests green. |
| 2026-11-25 | Cleanup pass on «مرا به خاطر بسپار»/refresh plus routine editing UI. Removed the dead `submit` emit, the unused `onMounted` initialisation and the redundant `remember_session=0` state (the marker cookie now exists only for a remembered session and is cleared otherwise); `apiRequest` keeps its retry flag internal. The dashboard's «روتین‌های من» cards now show «ویرایش» next to «حذف» with an inline edit form wired to the existing `PUT /api/v1/routines/{id}` through the new `useRoutineStore.updateRoutine`. |
| 2026-11-25 | F-033 closed as Done: added the checklist, calendar and notes sections. New owner-scoped tables (`checklist_items`, `notes`, `calendar_events`, migration `b7e2c9d4a1f0`) with `/api/v1/checklist-items`, `/api/v1/notes` and `/api/v1/calendar-events` (with `start`/`end` filtering) endpoints, dark RTL pages at `/checklist`, `/calendar` (Saturday-first month grid in Persian digits) and `/notes`, and an «ابزارهای من» card grid on the dashboard. 90 backend and 159 frontend tests green. |
| 2026-11-25 | Calendar switched to the Jalali calendar: `shared/utils/calendar.ts` now converts Jalali↔Gregorian with inlined arithmetic (no ICU, no new dependency), builds Saturday-first Jalali month grids with Persian month names, and keeps storing ISO Gregorian day keys; the page shows the selected date in Persian instead of a Gregorian date input. The three tools were added to `BottomNav` so every page can reach them, and their «بازگشت به داشبورد» header links were removed. |
| 2026-11-25 | F-035 specified: a dashboard «مربی و مشاور» section where a user selects one mentor (active consent grant), chats 1:1, receives mentor-authored programs (study/sport/life/other) and adopts one as a routine; a role-gated `/mentor` workspace lets mentors see consenting clients, reply, and send programs. |
| 2026-11-26 | Login mobile review: the artwork is a fixed backdrop with the form as a bottom sheet (verified at 390×844 and 320×568, no clipping or horizontal overflow), the tagline gained a text shadow for contrast, and the remember/forgot row now wraps whole labels instead of splitting them on narrow screens. Follow-up simplification: the dashboard request card moved into `MentorApplicationSection.vue`, the duplicate success notice was removed (the pending banner confirms submission), and admin status styling became a lookup table. |
| 2026-11-26 | F-036 closed as Done: a user submits expertise/biography/documents on `/become-a-mentor` (entered from the dashboard «درخواست همکاری به عنوان مربی» button), the request waits as `pending`, and `/admin/mentor-applications` lets an administrator approve (role becomes `mentor`, public profile published) or reject it with Persian error handling. New `mentor_applications` table and migration `f1a2b3c4d5e6`; 102 backend and 180 frontend tests green. |
| 2026-11-26 | Login fixes: selecting a role that contradicts the account's server role now shows «نقش انتخاب شده با نقش واقعی حساب یکی نیست» on the form instead of routing to `/forbidden` (the session is ended so the wrong-role login leaves nothing behind); on mobile the artwork is a fixed backdrop and the form rises over it as a rounded bottom sheet, so the picture is never cropped by scrolling. |
| 2026-11-28 | F-038 built: after a successful login the redirect is decided only by the server-owned role — `admin` opens `/admin`, a user or mentor opens `/dashboard` (mentors reach their workspace from the dashboard link). The mentor-specific `/mentor` branch was removed from `LoginPage.vue`, which now uses the shared `panelPath` mapping, and the auth store test asserts the role from `/auth/me` is kept for the router guard. |
| 2026-11-28 | F-041 built: each published template card now has a «استفاده از این قالب» button that activates it for the signed-in user, creates the routine once and answers with «قالب «…» برای شما فعال شد.»; the card turns into «فعال شد» and a «قالب‌های استفاده‌شده» list shows every activated template with its date. New table `routine_template_adoptions` (unique user+template, title snapshot, migration `c2d5e8a1f3b7`) and endpoints `POST /api/v1/templates/{id}/use`, `GET /api/v1/templates/adoptions`. |
| 2026-11-28 | F-040 built: the admin panel now follows the shared day/night switch for every section, not only the sidebar. All surfaces moved to `--admin-*` tokens with a night palette, Element Plus gets dark `--el-*` surfaces (including teleported dialogs and messages), and the literal violet utilities used by admin views receive dark equivalents; a CSS contract test guards palette parity. |
| 2026-11-28 | F-039 built: `GET /api/v1/templates` returns the published routine templates (drafts stay admin-only), `useTemplateStore.fetchPublished()` loads them, and `/dashboard` renders a «قالب‌های آماده» section with the title, description, category and duration in Persian digits; the block is hidden when nothing is published and a failed request never hides the rest of the dashboard. |
| 2026-11-28 | F-037 built: `/api/v1/admin` dashboard, user controls (ban/disable/temporary password), mentorship supervision (assign/remove/read threads), template and category CRUD, broadcasts and the log viewer, all audited. Migration `b3c1d7e9a2f4` adds `users.is_active`/`is_banned` plus `routine_templates`, `habit_categories`, `broadcasts` and `system_logs`; banned or disabled accounts now get `ACCOUNT_DISABLED` at login, refresh and on the next request. The admin panel was rebuilt with Element Plus in a purple/white RTL theme across five sections. 108 backend and 181 frontend tests green. |
| 2026-11-25 | F-034 closed as Done: calendar events accept an optional local time (`event_time`, migration `d5a2f8c1e6b4`), the add form has a «ساعت (اختیاری)» field, the month list shows the time in Persian digits, and `TodayReminders` (mounted in `App.vue`) shows a dismissible «رویدادهای امروز» banner with an opt-in browser notification at load and at each event's time. |
| 2026-11-29 | Login artwork updated: the supplied portrait illustration replaces the old background on every auth screen. On laptops the picture is now fitted whole inside its column (`object-contain`), with a blurred copy of the same picture behind it filling the leftover side bands, so no part of the artwork is cut off top or bottom at `lg` widths; the mobile fixed-top picture and bottom-sheet form are unchanged. |
| 2026-11-29 | Login laptop layout: the artwork column is now sized to the picture's own 3:4 ratio at full viewport height (`lg:w-[min(50vw,75vh)]`, form takes the rest), so the picture fills its column edge to edge with nothing cropped, and the blurred duplicate copy behind it was removed. Mobile layout unchanged. |
| 2026-12-05 | F-043 built: the AI Studio export shipped a Vue frontend plus an in-memory Node mock; the frontend was already ours, so only its capabilities were ported to FastAPI. New tables `subscription_plans` (seeded free 5 routines / pro unlimited + mentor access) and `routine_check_ins` (unique `routine_id`+`local_date`, timezone snapshotted) with migration `9d3f1a7b2c5e`; `users.plan_code` backfilled to `free`. Added `GET /api/v1/plans`, `POST`/`DELETE /api/v1/routines/{id}/check-in` (idempotent per local day, streak/total in the routine payload), `GET /api/v1/mentors/clients/{id}/routines` (consent re-checked), `GET /api/v1/admin/users/{id}`, `POST /api/v1/admin/users/{id}/plan`, `POST /api/v1/admin/mentors/unassign`, `GET`/`PUT /api/v1/admin/plans`, plus server-side `PLAN_LIMIT_REACHED` on routine creation. 139 backend and 223 frontend tests green; the migration was applied to `dev.db` and reversed/reapplied with all 4 accounts, 4 routines and 1124 logs intact. No frontend file needed changing. |
| 2026-12-02 | F-042 built: `/login` (and the other auth screens) is split two thirds artwork on the right / one third login card on the left; the artwork fills the page height, its edge continues behind the card as a blurred, scaled copy so the picture runs under the panel, and on phones the picture is pinned to the viewport with the card over its lower part. `/dashboard` was repainted in the admin panel's purple palette. `shared/appTheme.ts` holds the `--panel-*` tokens, pinned by test to the admin palette, and both shells bind them so the shared theme switch repaints them. |
