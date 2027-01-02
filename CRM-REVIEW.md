# Real Estate CRM — Initial project audit
**Review date:** 1 January 2027  
**Reviewed:** Real-Estate-CRM.zip (read-only source review; no edits to the uploaded project)

## 1. Executive verdict

Keep the current modular MEAN architecture. There is a usable foundation, but Phase 5 is not complete or ready to release. Do not start a new feature phase until the application can start from a clean checkout, users can log in, permissions work correctly, and all existing administration screens are verified.

Your observation is right: the login experience needs improvement, and test accounts are necessary. A staff-only CRM should not have public self-registration. Bootstrap the first Super Admin using a safe seed script; then provision staff through authorized administration screens. For development, seed 3–4 fictional accounts with different roles. Use Super Admin, Admin, Sales Manager, and Sales Executive to exercise the entire permission matrix. Do not use publicly known passwords in production.

The system is a foundation for a CRM, not yet a functioning end-to-end sales CRM. Leads, customers, property inventory, visits, follow-ups, bookings and real dashboards are not connected to working business APIs.

## 2. Scope and evidence

Archive contains 445 entries (including directories), approximately 3.57 MB uncompressed, including 334 actual files:
- 6 root documents/config files.
- 47 backend authored/config files, including scripts, models, controllers, middleware, routes, utilities, validators and two test suites.
- 165 frontend authored/config files, including 154 files under src, 30 Angular specs and the saved build log.
- 101 generated coverage files and 15 built frontend files. These were treated as generated evidence, not independent source requiring duplicate review.

The source, templates, styles, project configuration, docs and tests were reviewed by subsystem. Lockfiles were checked for resolved versions; generated bundles and coverage are historical artifacts, not authoritative tests. The original archive contains no node_modules or database dump. No existing MongoDB records have been assumed.

**Verification performed:**
- All backend source/script files pass Node's syntax check. This does not prove behavior.
- Static relative import resolution found 12 broken backend script imports and two broken dashboard spec imports.
- The included frontend build.log shows a successful production build with ~1.16 MB initial raw bundle, ~238 KB transfer estimate; this predates this review and is not a fresh build.
- Its coverage report records 51.45% statements, 19.46% branches, 42.55% functions, and 51.88% lines. User, Employee and Master controllers have only 23.33%, 23.52%, and 18.6% statement coverage respectively. These are archived results and not fresh coverage.
- See the verification note at the end for execution limitations/results.

## 3. Prioritized technical findings

Severity: **P0** blocks use or presents a major security/correctness concern; **P1** must be resolved before feature expansion; **P2** improvement or release hardening. Paths are relative to the project root.

### A. Setup, security and authentication

| ID | Priority | Evidence | Recommended correction |
|---|---|---|---|
| A01 | P0 | `backend/scripts/seed.js:2–7` imports `./src/...` from scripts/ rather than `../src/...`. | Fix imports; make permission/role seeding idempotent (upserts + fresh lookups); seed users only when explicitly enabled. Require seed credentials through environment variables and block production demo seeding. |
| A02 | P0 | `frontend/src/app/core/constants/app.constants.ts` sets relative `/api/v1`; `frontend/angular.json` has no dev proxy. | Add a development proxy to the API or an explicitly configured environment base URL; use same-origin reverse proxy for production. Verify cookie behavior. |
| A03 | P0 | `auth.controller.js:249–255,269–272` reads/writes passwordResetToken/passwordResetExpires absent from user schema. `config/database.js` sets strictQuery=true. | Disable the unfinished reset endpoint until fixed. Unknown reset filter fields can be stripped by Mongoose, potentially resulting in an unsafe unscoped lookup in runtime configuration. Store hashed, single-use, expiring tokens with explicit schema fields, safe query and atomic consumption; verify invalid tokens never change any account in real DB tests. |
| A04 | P0 | `auth.controller.js:114–122,195–203,225–232`: refresh cookie scoped to /auth/refresh, so normal logout cannot read it. Logout is not authenticated and access JWTs are not session-bound. | Define session revocation semantics; scope cookie to auth routes, clear exactly matching attributes, revoke server session and invalidate/reject access tokens per approved policy. Include configurable API prefix. Test replay/expired/logout/deactivation cases. |
| A05 | P0 | `backend/.env` included in ZIP; default privileged password is present in code and login UI. | Remove from distributions, review Git history, rotate any credentials actually used, never echo secrets. Use placeholder-only .env.example, configurable strong secrets and local-only demo setup. |
| A06 | P0 | `User.routes.js` restricts create to super_admin but edit/activate use permissions. Seed grants Admin every permission, manager user visibility. `User.controller.js:110–125` directly accepts role and isActive. | Enforce a single agreed permission matrix; limit role assignment and disclosure, protect higher-privilege accounts and last Super Admin; ensure all deactivation paths revoke sessions. No privilege escalation through PUT. |
| A07 | P0 | `app-routing.module.ts` main routes lack guards, admin and masters child routes have none. Dashboard alone has AuthGuard. Sidebar's hasAccess always returns true; PermissionDirective.checkPermission checks only whether action/module strings exist. | Enforce authenticated main layout and role/permission-specific routes and actions; use store permissions, including dynamic changes. Backend remains the authority. Add explicit 403/404 routes instead of redirecting every invalid path to dashboard. |
| A08 | P1 | `auth.effects.ts` restores from localStorage and maps to loadUserSuccess with cached permissions; reducer's loadUserSuccess doesn't clear isLoading; guard takes first authentication value during asynchronous restore. | Introduce an initialized/restoring state; await restore in guards; use server-returned permissions. Consume validated returnUrl and synchronize the store on login/refresh/profile/logout. |
| A09 | P1 | `main-layout.component.ts` logs out directly through AuthService; store effects/reducers separately handle logout; interceptor also calls service directly. | Choose one auth-state pathway. Clear state on logout even when network fails, redirect appropriately, avoid conflicting storage/store state. |
| A10 | P1 | `auth.interceptor.ts` queues requests while refreshing; failed refresh leaves queued waiters waiting for non-null token; catches retry errors in same catch; no store update after refresh. | Implement single-flight refresh with success/error completion for every waiting request, retry once, exclude auth business errors, and scope credentials to trusted API only. Test multiple simultaneous 401s. |
| A11 | P1 | `storage.service.ts` stores access token in localStorage and includes unused refresh-token methods; JSON parse unguarded. Remember Me form field unused. | Decide in-memory access token + HttpOnly refresh cookie with startup restoration, or document justified trade-off; remove unused refresh-token localStorage API. Remove/implement remember-me honestly; handle storage failure. |
| A12 | P1 | `auth.controller.js:104–108,171–183` deletes sessions by IP, non-atomically rotates tokens, assigns unrelated replacement ID, validates role after rotation, no inactive-role check. | Use explicit session ID/device identifiers and atomic rotation; reject inactive/deleted user and role before issuing new token; define token reuse response. Add expiry index/cleanup and unique token hash index. |
| A13 | P1 | `auth.controller.js` forgot-password returns success but only logs token queued; `forgot-password.component.ts` displays success even on network error. Requirements exclude external email integration. | Approve transactional mail/password-reset delivery or admin-assisted reset flow; no false "email sent" claim. Hide unfinished controls until enabled. Add actual reset success and failure tests. |
| A14 | P1 | `validate.js` returns raw input values including invalid password fields; errorHandler returns Mongoose error values. | Never echo passwords, token values or sensitive fields; produce allowlisted field errors and redacted structured logs. |
| A15 | P1 | `auth.validator.js` validates weak minimum length, lacks type/max byte checks; email normalization differs from user creation. UpdateProfile has no validation. | Use consistent canonical email and password rules on create/reset/change; allow passphrases and protect bcrypt byte limit. Validate profile, ensure response shape and allow clearing phone. |
| A16 | P1 | `config/index.js`, `config/validation.js`, rateLimit.js and auth.routes.js: config defaults, weak placeholder detection, duplicated limiter, unvalidated expiry, Swagger enabled by default. | Validate secrets, durations, port, CORS, production DB and HTTPS/reverse proxy; centralize limiters, configure trust proxy where appropriate, disable or protect production docs. |
| A17 | P1 | `middleware/auth.js` looks up user/role for each request; checks passwordChangedAt using fractional timestamp against integer iat, optionalAuth does not enforce same active-role checks. | Normalize token invalidation timestamps/session versions, share verification logic; handle missing references and test immediate login after password change. |
| A18 | P2 | `app.js` disables CSP and has no shown sanitization/HPP despite architecture claim; Morgan combined logs full requested URL, health readiness exposes DB host/name. | Harden by threat model; strict input allowlists and scalar query validation; configure CSP as appropriate, redact URLs, reduce public health details, add deployment headers. Use request ID safely; logger should honor config level and retain redacted structured context. |

### B. Data model and backend API

| ID | Priority | Evidence | Recommended correction |
|---|---|---|---|
| B01 | P0 | `employee.model.js` requires userId but `employee-form.component.ts` never supplies it. Employee list excludes userId. | Add existing-user selection and consistently return linked user ID; choose a clear employee/account provisioning workflow. |
| B02 | P0 | `User.controller.js` create accepts role name or ID; update stores role as supplied; UI sends role name. List is unpopulated, UI expects role.name or raw string. | One typed contract for ID and display name. Resolve and validate role on both create/update; filter valid active roles; render readable names. |
| B03 | P1 | `Employee.controller.js` allows arbitrary manager/team/user references; deactivation only sets Employee.isActive and revokes refresh sessions, not User.isActive; update bypasses revocation. | Define account/employee status consistency, validate references and hierarchy, guard against self/circular manager links, enforce team scope, handle reassignment before deactivation. Transactions/atomic operations where consistency requires. |
| B04 | P1 | `User.model.js` references Team but no Team model or routes exist. Employee team is free text. | Implement Team once with manager/member relationships and canonical ObjectId. Define source of truth for names/contact/active state across user and employee records. Avoid duplicate identity records drifting. Remove salary unless clearly in scope; restrict sensitive HR fields. |
| B05 | P1 | `master.model.js` combines source + property status + property type + location/amenities in a single record with hardcoded enums. | Use independently configurable master categories and stable codes (e.g., category, code, label, active, order). Keep state-machine statuses fixed or validate transition semantics. Include listed lead sources/reasons/follow-up types; seed defaults and plan migration. |
| B06 | P0 | `masterIntegrity.js` counts references only in MasterData itself using string fields compared to ID; `master.controller.js:86–95` deletes without calling integrity check. | Do not claim integrity is implemented. Enforce reference checks from actual consuming collections at deletion/archival; allow only known categories, deny deletes referenced by active records, and test directly at API. |
| B07 | P1 | `User.routes.js`, Employee.routes.js, master.routes.js lack request validators. Master controller spreads req.body and passes req.body into update. | Validate all request body/route/query fields; whitelist writable fields; validate ObjectIds, status booleans, role IDs, lengths; prevent update operator injection/mass assignment; centralize errors, return 400/422/409 consistently. |
| B08 | P1 | Users search uses raw regex and email only; pagination page/limit unbounded; employee no search, no multi-sort; masters return entire array. | Implement bounded shared pagination (e.g., default 10/max 100), escaped search, typed filters, whitelisted sorting, indexes; ensure correct 0-results behavior. |
| B09 | P1 | ApiResponse.paginated returns data array plus pagination; users/employees return named arrays nested in data; core frontend services expect different shape. | Adopt one documented DTO and pagination structure across API and UI (e.g., data items and pagination metadata), serialize IDs consistently and avoid leaking persistence details. Include contract tests. |
| B10 | P1 | No services/ directory despite layered-architecture rule; business logic directly in controllers, duplicate asyncHandler/password hashing/rate limit definitions. | Refactor incrementally into focused services and validators without excessive abstraction, use one shared helper for each concern, lowercase route/controller file naming consistently and update imports. |
| B11 | P1 | Swagger annotations only exist for health/info; health is mounted both root and versioned; config includes API prefix, spec info path includes prefix too. | Document real endpoints, payloads, public/protected security rules, errors and examples; correct path/base URLs and versioned/unversioned health distinction. |
| B12 | P1 | Soft delete requirement absent in schemas, masters hard-delete; audit trail absent. | Decide archive visibility and consistent isDeleted/active semantics. Add actor/time and status change audit history, ensure sensitive details are redacted. |
| B13 | P1 | RBAC helper checkRecordAccess exists but no route actually uses it; admin/manager employee list has no team scope. | Enforce ownership and team access at query and mutation level as features are introduced. Test cross-team/list/ID access. |
| B14 | P2 | `server.js` globally monkey-patches app.listen, stores global HTTP server; repeated database listeners; rate limit config unused. | Simplify startup/shutdown lifecycle, prevent duplicate listeners, validate connection safely, use shared config. Add deployment/readiness checks. |

### C. Frontend design and functionality

| ID | Priority | Evidence | Recommended correction |
|---|---|---|---|
| C01 | P0 | No Angular Material theme configured in angular.json or styles.scss; no Material icon font or SVG icon registration; no Bootstrap stylesheet despite package installed. Bundle global CSS is only ~2 KB. | Set up a real Angular Material 19 theme once, choose Material as component system; use Bootstrap utilities selectively if wanted. Self-host or correctly load icons/font. Verify overlay styles, dropdowns, dialogs, datepicker and focus. |
| C02 | P1 | Auth layout has gradient full-screen toolbar, repeated brand, footer, outlined card, no brand imagery; login has demo password printed. Forgot/reset header text is white within the card. | Redesign the login as a clean business app (see design brief). Keep authentication error, input states and contact-admin link. Remove demo passwords from regular UI and fix color contrast. |
| C03 | P1 | Main layout has fixed-width side mode even on narrow screens; duplicate branding in header/sidebar; mobile overflow risk, hardcoded padding and colors. | Responsive shell with collapsible desktop sidebar and mobile drawer; concise top bar, accessible focus and keyboard navigation, consistent content spacing. |
| C04 | P1 | `sidebar.component.ts` advertises Leads, Customers, Properties, Follow-ups, Site Visits, Bookings, Roles, Teams, Reports and Audit Logs without their actual routes; header links profile/settings/notifications; footer href="#". | Hide unfinished navigation, or clearly show “not available yet” only when useful. Add explicit not-found and forbidden pages. No deceptive buttons or dead links. |
| C05 | P1 | Dashboard stats signal initialized null; charts/activity arrays empty; no backend Dashboard route. Page-header hides projected action if showBreadcrumb=false and no actions array. | Show honest setup/dashboard empty state; only render real modules and analytics. Implement role-scoped dashboard after core data exists. Fix header-action projection. |
| C06 | P1 | Users and Employees components duplicate tables, toolbar and CSS; Master form duplicates hardcoded enum options. | Adopt reusable table/filter/header/confirmation components after fixing their behavior; use strongly typed view models, shared design tokens and typed API responses. |
| C07 | P1 | User list sends filter object replacing previous filters, search on every keystroke, can show stale responses; empty filter converted to false on backend; paginator ignores pageSize. Employee paginator also ignores pageSize. | Compose filters, omit empty values, debounce, cancel stale requests, handle page changes and size changes, set total and correct page after deletion. |
| C08 | P1 | Admin forms close before API request succeeds; generic snackbar on error; no field-level API errors; UserForm validators added without updateValueAndValidity; employee has manual manager ID. | Keep dialog open while saving, show validation and loading, prevent duplicate submit, use searchable user/manager/team selections, disable unauthorized actions and confirm status changes. |
| C09 | P1 | Two form components use inline template/style despite four-file requirement. | Split EmployeeForm and UserForm into .ts/.html/.scss/.spec.ts; maintain standalone component structure where useful. |
| C10 | P1 | `master-list.component.ts` calls native confirm then delete, not shared confirmation or integrity endpoint. No paging. | Shared confirm/dialog, backend-enforced archive/reference protection, typed paginated listing/sort/filter. |
| C11 | P1 | `shared/services/api.service.ts` and core + feature-specific UserService overlap, inconsistent wrapped responses, many any types. SharedModule re-provides root-injectables in lazy modules. | Unify API contract and HTTP client helpers; consolidate duplicate user services, keep root services singleton (particularly LoadingService/ToastService), map DTOs at API boundaries. |
| C12 | P1 | DataTable row checkbox toggles selection without emit; selection remains across data reload, tracks actions by icon, config required without guard, sort clearing not emitted. | Define stable ID-based selection, emit all changes, test pagination/selection/disabled action and keyboard-accessible sort. |
| C13 | P1 | PermissionDirective does not subscribe to real permission state; ClickOutsideDirective listens twice; FocusDirective leaves pending timeout; SearchFilterComponent subscribes without cleanup, duplicate clear/search and duplicate chip keys. | Correct change handling, use one outside listener, cancel timers, use DestroyRef/takeUntilDestroyed, unique filter chips and immutable search values. |
| C14 | P2 | status-badge has duplicate pipe/component, default color inconsistency. Date/phone/currency/truncate formatting edge cases untested. | Standardize display conventions (INR, IST/local timezone policy, phone formatting), status mapping, test null/zero/invalid input and rounding. |
| C15 | P1 | All component SCSS files have zero var(--...) use; repeated hex colors, global font overridden and dark-mode only partially applied; no clear design token integration. | Use theme tokens in components; retain two styling partials where practical, allow approved theme partial; remove unused utility duplication. Start with coherent light theme, introduce dark mode only after testing. |
| C16 | P2 | Many component imports include unused Angular Material modules; SharedModule loads a broad set; NgModule and standalone hybrid okay but sometimes redundant. | Keep approved Angular 19 hybrid strategy; remove unused imports/modules, use lazy routing, OnPush, Signals and RxJS appropriately. Do not rewrite solely for novelty. |
| C17 | P2 | index.html title "Frontend", generic favicon, duplicate UI branding, missing aria labels for icons, skip-link style without actual link. | Set app title/brand, accessible dialogs/actions/labels, skip link and keyboard focus, visible error/empty/loading states. Test 390px mobile + tablet + desktop widths. |

### D. Test and release quality

| ID | Priority | Evidence | Recommended correction |
|---|---|---|---|
| D01 | P0 | `jest.setup.js` connects to configurable URI, deletes collections after each test and drops entire database at suite end; no guard ensuring disposable DB; suites can race on same DB. | Before testing, verify isolated test database/name, fail closed if equals real database, use per-worker unique DB or serial suite, centralize lifecycle. Do not run the existing destructive setup against arbitrary environment values. |
| D02 | P1 | Auth tests don't verify actual token refresh, cookie logout/revocation, successful reset/change/profile, authorization matrix, concurrency. README and TASKS overclaim verification. | Add integration tests on isolated DB verifying actual state and response details. Include invalid-reset regression under production-like strictQuery. |
| D03 | P1 | 17 non-standalone component specs use imports rather than declarations/module. Dashboard charts/stats specs reference nonexistent ../../shared/shared.module path; App spec expects "frontend"/"Hello, frontend". | Fix TestBed and test paths, use actual app requirements; test store/router/service providers and animations; don't silence failures with schema shortcuts. |
| D04 | P1 | Backend integration suites only auth + foundation; no master/user/employee/RBAC suites despite completion claimed. | Build real CRUD, permission, validation, integrity and lifecycle tests, independent of UI. |
| D05 | P1 | No browser end-to-end suite, CI workflow, lint script, deployment instructions, migration or health/release process. | Add reproducible setup/CI using lockfiles, build/type/lint/tests and smoke/e2e flow; document MongoDB startup and deployment reverse proxy. Use a supported Node version and pin toolchain. |
| D06 | P2 | ZIP includes real .env, generated coverage/dist and build.log; lockfiles included (good). | Share source-only snapshots, exclude secret/generated files; keep lockfiles and examples. |
| D07 | P2 | Angular 19.2 is now listed as unsupported in official compatibility table. Project intentionally targets 19. | Retain Angular 19 during foundation stabilization as requested/project rule. Then discuss a separate supported-version upgrade before production. Do not silently upgrade. |

## 4. UI/UX direction (proposal, not an applied design)

**Login:** clean two-column desktop layout. A calm real-estate photograph on the left with understated branding; white right-hand form, dark navy headings, one teal/blue primary action, properly spaced inputs, visible focus, password visibility toggle and useful error feedback. On mobile, prioritize the form and remove the decorative image. No gradient-heavy template or production demo credentials. Show "Contact your administrator for an account." Forgot password only after the recovery workflow is real.

**App shell:** a restrained navy/white/neutral palette, cohesive icon set, sidebar with only working role-specific items, top bar with real account menu, page title + one primary action. Use a consistent layout across Users, Employees and Masters. Tables have search, filters, status badges, pagination, empty/error/retry states, accessible actions and responsive overflow. Forms retain data when API fails.

**Dashboard:** until business APIs are ready show a short onboarding/next-step panel and actual available administration functionality. Later show role-scoped KPIs, lead pipeline, pending follow-ups, upcoming visits, inventory and actionable activity. Never fill runtime stats with fake revenue.

**Design acceptance:** approve desktop and mobile login first, then authenticated shell, then one administration listing/form as the design baseline. Confirm keyboard navigation and contrast. This UI proposal is based on source/layout inspection, not a verified live screenshot.

## 5. Business scope/status compared with REQUIREMENTS.md

| Module | Current state | Required before completion |
|---|---|---|
| App foundation | Partial | Reproducible startup, config, API contract, theme and test infrastructure |
| Authentication and RBAC | Partial; high-priority defects | Account bootstrap, reset/change/profile, verified session lifecycle, real role enforcement |
| Users & Roles | Partial CRUD | Validated role lifecycle, permissions UI/API, scope, safe activation |
| Employees & Teams | Partial CRUD | Linked-user selection and status, actual teams and hierarchy |
| Master Settings | Partial; model wrong for configurable categories | Independent categories, lookup APIs, reference integrity, seed |
| Dashboard | Placeholder | API-backed scoped metrics and filters |
| Leads / Customers | Not implemented | Actual lead pipeline, deduplication, assignment, customer conversion |
| Properties | Not implemented | Projects/towers/units and inventory locks |
| Follow-ups / Site Visits | Not implemented | Schedule, activity/outcome, overdue rules |
| Bookings | Not implemented | Approval, unit reservations/concurrency, cancellation and documents |
| Notifications / Reports / Audit | Not implemented | Event-driven in-app notifications, scope, export, traceability |
| Deployment and release | Not established | CI, e2e, migrations, backups, configuration, supported runtime |

Existing requirements provide a strong base. Resolve these decisions before dependent implementation:
- Role matrix: whether Admin may manage non-Super-Admin staff; whether manager may view/edit employees in their team; never allow escalation. Document all allowed actions.
- Password recovery: transactional email is distinct from marketing integrations; choose whether to approve it or use administrator-assisted reset.
- Team ownership, lead lifecycle (when conversion creates a customer), and audit retention.
- Master status configuration vs invariant workflow states; allow editing label/order without breaking transition rules.
- Archive visibility, file size/MIME types, reservation grace period (open in current requirements).
- Deployment topology (single company vs future multi-tenant, currently single company), currency/timezone, payment/financial record precision, PII/access and retention.
- Clarify property and lead/booking transition consistency: reserve atomically when booking starts, confirm/book according to approved flow, release on rejection/cancellation. Use idempotency, transaction/conditional update, concurrency tests.

Do not expand scope into payment gateways, full ERP, messaging integrations, AI or multi-tenancy without approval.

## 6. Markdown audit and Claude Code workflow

The existing CLAUDE.md is a valid project instruction file with 102 lines. No special template, XML/YAML or magic section numbering is required. The official Claude Code guidance recommends brief, concrete, non-contradictory project instructions under roughly 200 lines; root CLAUDE.md placement and Markdown sections are correct. See https://code.claude.com/docs/en/memory (Write effective instructions).

The problems are *content* and *consistency*, not invalid Markdown:

- CLAUDE.md: section 11 sits before 5; rules demand preserve existing design but the current design requires a deliberate redesign; global tokens are unused; "same appearance" should apply only to refactoring without approved design changes. Four-file rule violated by UserForm/EmployeeForm. "Follow ARCHITECTURE.md once finalized" is ambiguous. Add exact build/test commands, demo data/security rules, acceptance/verification definition.
- ARCHITECTURE.md: styles.scss tree placement wrong (actual src/styles.scss); planned feature directories, services layer, Team/Audit models are described as if present; authentication omits refresh-cookie/session model; API contract and data scoping not specified. Distinguish current and target architectures.
- REQUIREMENTS.md: valuable business IDs and acceptance criteria. Keep the document; resolve permission matrix contradictions, password recovery delivery and the open questions above. Clarify state machines and security/operational constraints. Avoid unapproved scope changes.
- TASKS.md: no longer a full project plan; contradictions (5/7 header, 3/7 summary and 100% backend claim). Implementation exists but unverified; tests and integrity not complete. Replace with a living backlog with pending/in-progress/verified/blocked states, explicit acceptance evidence and IDs. Save the old completion report in history or Git rather than deleting its historical claims.
- README.md: setup omits npm run seed, development proxy, test DB safety, recovery decision, demo credentials provisioning and exact startup sequence; update after validation.
- frontend/README.md: default Angular CLI boilerplate; replace with app-specific scripts, environment config, proxy and architecture conventions.

A proposed replacement CLAUDE.md and TASKS.md are included in the review package. They are drafts for approval, not changes to the uploaded project. Keep REQUIREMENTS.md and ARCHITECTURE.md until their business decisions are approved. Do not import the full lengthy requirements and task history automatically into every session; point Claude to the specific files and task IDs for relevant context. If needed later, use scoped .claude/rules for frontend/backend rules. For collaboration with Codex, consider a single shared AGENTS.md instruction source referenced by CLAUDE.md only if both tools support the chosen workflow; do not maintain contradictory copies.

Angular reference: https://angular.dev/reference/versions — the project's Angular 19.2, TypeScript 5.7 and RxJS 7.8 are compatible with Node 22, though Angular 19 is no longer officially supported.

## 7. Recommended order

1. **Stabilization and security:** fix seed and dev proxy; disable/fix unsafe recovery; fix guarded session flow and RBAC; ensure safe test database; validate build.
2. **UI baseline:** design and approve login, Material theme, icons and shell; verify 3–4 role logins, refresh/logout and mobile layout; remove dead links.
3. **Complete Phase 5:** users, employees/teams, roles/permissions and master configuration CRUD; standard typed contract, safe reference checks, shared table/form behavior; real integration/e2e tests.
4. **Core business CRM:** implement Leads and Customers with assignment/scope/state history, then Properties (project/tower/unit), then Follow-ups and Site Visits.
5. **Bookings:** inventory reservation/concurrency, approval, cancellation, manual payment record, PDF and audit.
6. **Dashboard, reports, notifications:** wire real role-scoped metrics, activity and exports as modules become available.
7. **Production readiness:** security review, deployment/CI, access tests, backup/restore, performance and upgrade discussion.

**Claude Code first task prompt:**

> Read CLAUDE.md, REQUIREMENTS.md, ARCHITECTURE.md, TASKS.md and CRM-REVIEW.md. Work only on the first stabilization task. Before editing, report the exact local startup/build/test blockers and proposed files. Fix the seed script imports, implement safe idempotent development account provisioning and configure the Angular development proxy. Do not add public registration or implement new business modules. Never run destructive database tests unless the target is a verified disposable test database. Show commands and actual verification results, update TASKS.md truthfully, and stop for review. If password reset is unsafe, disable it until the separate security task is completed. No credentials or tokens in source/logs/screenshots.

Use one focused change per Claude session/branch, then independently review the diff and test results here. No need to rewrite the entire project.

## 8. Fresh verification results (1 January 2027)

Performed in an extracted scratch copy. The original ZIP and all authored application files were left unchanged.

| Check | Result |
|---|---|
| npm ci --ignore-scripts --no-audit --no-fund (both applications) | PASS — 509 backend and 961 frontend packages installed from lockfiles; initial offline attempts failed due to empty cache. |
| Backend node --check on all source/script JS | PASS — no syntax error. |
| npm run build -- --configuration=production | PASS — build completed in 7.925 s, initial 1.16 MB raw / 238.39 KB estimated transfer. |
| npm run build -- --configuration=development | PASS — build completed in 6.405 s, initial 4.79 MB raw. The documented Store compile/build blocker is not reproducible in this snapshot. This is not a browser runtime test. |
| Frontend tsc --noEmit -p tsconfig.spec.json | FAIL — 6 errors: two wrong SharedModule imports, two Observable<null> mocks where Observable<void> is required, two dashboard spec name-property mismatches for User. Additionally 17 non-standalone specs import the component into TestBed instead of declaring it (static finding). |
| Backend seed startup | FAIL — confirmed MODULE_NOT_FOUND for ./src/config before any database connection. |
| Password reset schema regression | FAIL — with real Mongoose and strictQuery enabled, casting the reset lookup stripped both undeclared schema fields, yielding an empty filter. Tested query casting only; no password/account/database was changed. Treat as P0. |
| Basic HTTP smoke checks with Supertest (no database) | PASS — health 200, readiness 503 (expected disconnected), version 200, unknown versioned path 404, unauthenticated /auth/me and /masters both 401, Swagger JSON 200. |
| Swagger completeness | FAIL — generated spec lists only four info/health paths, not auth/admin CRUD. |
| Login input validation | 422 returned as expected, but the validation response includes the submitted invalid password value (redaction failure confirmed). |
| Full backend Jest suite / actual MongoDB login | NOT RUN — no MongoDB server installed/connected in this environment, and current Jest setup deletes collections/drops configurable database. Must first establish isolated disposable test DB. |
| Full Angular Karma/e2e and desktop/mobile visual screenshots | NOT RUN — local Chromium launcher has no underlying browser binary; Playwright browser download failed. Spec typecheck fails before Karma execution anyway. UI issues above are based on source and compiled styling evidence, not live screenshots. |
| Dependency vulnerability audit | NOT RUN — lockfiles inspected and packages installed; no claim that dependencies are vulnerability-free. |

Runtime used for these checks: Node v24.24.0 / npm 11.21.3 available in scratch. Angular 19 officially supports Node 22, not Node 24; reproduce on Node 22 in the project before approving a release. Although both builds succeeded here, neither one establishes authenticated browser behavior or database correctness.

**Conclusion:** the build itself is not the immediate blocker. The broken seed, missing dev API forwarding, password-reset security issue, role/route enforcement, and failing test compilation must be addressed before calling the foundation complete.
