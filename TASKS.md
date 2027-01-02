# Real Estate CRM backlog

Updated 1 January 2027. Scope follows CRM-PHASE1-REVIEW.md sections 4 and 5, CRM-REVIEW.md and the IDs in REQUIREMENTS.md. Earlier Phase 5 completion claims remain available in Git at 471d959:TASKS.md. This ledger supersedes their status. The proposed replacement documents referenced in the audit were absent, so this merges the available requirements and review findings.

## Phase 1 technical stabilization

Phase 1 technical checks passed locally on 1 January 2027. Await review before UI redesign or expansion. Production release and the Phase 5 administration gate remain open.

| ID | Status | Evidence and limits |
| --- | --- | --- |
| TSK-S1 / A01, D01 | Passed locally | Fixed seed imports retained. Jest creates random per-suite loopback databases, verifies ownership and emptiness before cleanup. Old test-pollution helper now delegates to Jest. |
| TSK-S2 / A02 | Passed locally | Real proxy readiness, login, refresh cookies and protected API calls in Chrome. |
| TSK-S3 / A03, A13 | Disabled and tested | Forgot/reset endpoints return 404. Removed unsafe handlers, recovery routes, demo password and unused remember option. Contact administrator until recovery delivery is approved. |
| TSK-S4 / A05 | Passed locally | Production, no opt-in, blank password, duplicate addresses and changed credentials refused. Two seed runs preserve four users with four distinct roles. Placeholder template restored. No tracked backend/.env history found by git log. Local fallback signing keys replaced during final cleanup. Assess any prior archive exposure separately. |
| TSK-S5 / A04, A10, A12, A17 | Passed locally | Session-bound access, single-use refresh rotation, concurrent loser and replay revocation, expired bearer logout, independent logins, inactive role, password change and immediate login, role change and reactivation. Angular tests settle simultaneous 401s on success, failure and retry denial. |
| TSK-S6 / A06, A07 | Passed for existing modules | User management restricted to Super Admin. Employees and masters require Admin or Super Admin plus action grants. Stale grants capped. Sales roles denied. Super Admin demotion/deactivation blocked. 403 and 404 pages tested. |
| TSK-S7 / A08, A09, A11 | Passed locally | Server restoration, guarded navigation, NgRx synchronization and in-memory tokens. Logout redirects on error. Network failure cannot revoke a remote session. Local pending flag prevents cookie restoration where storage works. |
| TSK-S8 / A14-A18 | Local checks passed | Input allowlists and bounded scalar queries, redaction, CSP, HTTPS proxy policy, production key and duration checks, configured cookie path and centralized throttling. Deployment review remains separate. |
| TSK-S9 / D02-D03 | Passed locally | Compiling specs and actual Jest, Karma, browser and build evidence below. No disabled test suites or schema suppression introduced. |
| TSK-S10 | Updated | README.md, frontend/README.md, CLAUDE.md and ARCHITECTURE.md describe setup, verification, actual features, planned work and scope boundaries. |

### Final cleanup and regression checks

1 January 2027. Local development now uses the previously empty loopback database `crm_demo`. The previous `real-estate-crm` database was left untouched. Only isolated test fixtures are removed by test teardown.

| Check | Result |
| --- | --- |
| Environment | Restored all 21 keys in `backend/.env.example`, including LOG_LEVEL and MONGODB_URI_TEST. Template secrets and accounts are blank. Replaced two legacy development signing defaults in the ignored local file with independent random keys. Restarting the local API invalidates old tokens. |
| Provisioning | Ran `npm.cmd run seed` from backend with process-only opt-in. Four distinct local passwords are stored only in the ignored environment file. The seed flag remains false there. |
| Configured accounts | `node backend/scripts/verify-dev-logins.js` passed for Super Admin, Admin, Sales Manager and Sales Executive after the key change. Each returned 200 for login, matching profile and logout. Logout cleared the cookie. The old bearer and refresh credentials both returned 401. |
| Git exclusions | Verified 16 representative paths with `git check-ignore`. No ignored files tracked. No matches for the six current local passwords and signing keys in the Git index or Git-visible working files. The example remains tracked. |
| Regression | Repeated the Jest, spec typecheck, Karma and production build commands below. Jest passed 30/30, typecheck exited 0, Karma passed 122/122 and the production build passed with a 1.16 MB initial bundle. Karma reported a forced browser shutdown after all tests completed. |
| Chrome smoke | Ran `node scripts/phase1-smoke.js` from backend per README. Discarded the first result because port 4200 was occupied. The dedicated server on 4301 passed all four roles through the proxy with disposable accounts, including reload, role checks and logout. The simulated offline logout also passed. |

### Earlier stabilization execution record

Windows, Node 22.24.0, existing dependencies, local MongoDB and Chrome Headless 159. Run each command in the indicated directory. No production data used.

| Directory | Command | Actual result |
| --- | --- | --- |
| Root | node --check for backend/src and backend/scripts JS and both Jest files | Passed. Smoke script syntax checked again after timeout adjustment. |
| backend | npm test -- --runInBand --coverage=false --silent | 30/30 passed across 2 suites. Baseline after isolation was 17/17. Coverage was not measured. |
| frontend | .\node_modules\.bin\tsc.cmd --noEmit -p tsconfig.spec.json | Exit 0. Fixed Observable mocks, dashboard imports and typed user fixture. |
| frontend | npm test -- --watch=false --browsers=ChromeHeadless --progress=false | 122/122 passed. First run had 17 failures. Fixed router fixtures, table defaults and input lifecycle tests, then reran all tests. |
| frontend | npm run build -- --configuration=production | Passed. Initial 1.16 MB raw and estimated 239.03 kB transferred. |
| frontend | npm run build -- --configuration=development --output-path=dist/development | Passed. Initial 4.79 MB. |
| backend | node scripts/phase1-smoke.js with temporary Playwright Core per README | Four real role logins passed with proxy, dashboard, reload refresh, users/employees/masters allow or forbid checks, unknown route, logout and denied re-entry. |

Both package manifest pairs passed npm ci --dry-run --ignore-scripts --no-audit --no-fund in temporary directories. This checked lock consistency only. Builds and runtime tests used existing installs.

The first sandboxed MongoDB connection failed with EACCES. Isolated reruns used local access. An unsupported CLI flag was removed from the smoke harness. A later browser run timed out at 10 seconds during parallel builds. The harness now allows 45 seconds per browser action. Another run timed out at the Executive menu after navigating away from the public 404. The final run explicitly waited for the 404 startup refresh response before navigating and passed all four roles, including a protected return URL and simulated offline logout for Super Admin. The expected unauthenticated refresh responses were 401 before login and after logout. Concurrent tabs or interrupted refresh delivery can require a new login under strict replay revocation. No live environment, index migration or deployment checks were performed.

## Administration completion gate (existing Phase 5)

| ID | Current work | Remaining acceptance criteria |
| --- | --- | --- |
| TSK-501 / B05 | Combined master schema and CRUD exist | Approve migration, independent configurable categories, stable codes, labels, order, active flags, defaults and workflow invariants for REQ-MST-001. |
| TSK-502 / B06 | Integrity helper checks the wrong collection and DELETE lacks enforcement | Implement server-side checks against actual consumers, reject referenced records and test delete/archive directly. Do not rely on current integrity results. |
| TSK-503 / B02, B07-B09 | Users list, create, edit and status APIs exist. Role names and IDs resolved on writes. | Finish consistent typed role and user DTOs, role administration, list filters, sorting, paging and field validation across clients. Define safe privileged transfer. |
| TSK-504 / B01, B03-B04 | Employee CRUD exists | Provide userId selection and linked account DTOs. Define user/employee status, team ownership, hierarchy validation, HR field access and reassignment before deactivation. No Team model yet. |
| TSK-505 / C06-C10 | Master listing and dialog exist | Typed paged data, shared confirmation, integrity errors and reliable save handling. |
| TSK-506 / C06-C09 | User and employee lists and forms exist | Complete account linking, searchable references, four-file forms, composed filters, page size, debouncing, server errors and confirmations. |
| TSK-507 / D04 | Existing component specs and targeted API authorization checks pass | Full CRUD, DTO, validation, negative, hierarchy, status, integrity and browser write-path coverage still required. |

## Remaining roadmap

- Pending approval for UI work C01-C05, C15-C17. Material theme, icons, login and shell, unfinished links, accessibility, responsive checks and honest dashboard empty state.
- Shared and API work B08-B12, C11-C14. Unify DTOs, services and pagination, complete OpenAPI, standardize soft deletion, fix table selection and sorting, directive cleanup and format edge cases.
- REQ-USR-001/002. Approve secure recovery delivery and finish profile/change-password screens. No public signup. Production bootstrap and any live credential rotation require owner action.
- REQ-LEA and REQ-CUS. Leads, assignment, deduplication, stage history and customer conversion. Then REQ-PRO inventory hierarchy and concurrency controls.
- REQ-FOL and REQ-VIS. Scheduling, outcomes, overdue state and visits. REQ-BOK approval, reservation, cancellation, manual payment and PDF.
- REQ-DSH, REQ-REP, REQ-NOT and REQ-AUD. Real scoped dashboard, filters, exports, in-app notifications, restricted audit history and retention.
- REQ-GEN and REQ-NFR, D05-D07. CI, lint, source-only packaging, backup/restore, migration and index review, production security and performance verification, dependency assessment and separately approved Angular upgrade.
- Open decisions in REQUIREMENTS.md section 20 and CRM-REVIEW.md section 5 remain open, including archive visibility, file constraints, reservation grace period, team scope and conversion timing. No new modules started.

## Phase 1 file inventory

Files edited or added during stabilization and cleanup, including work built on existing local changes. The existing reviews, style partials, Angular workspace changes and validation middleware were retained.

<details>
<summary>Changed paths</summary>

- .gitignore
- ARCHITECTURE.md
- CLAUDE.md
- README.md
- TASKS.md
- backend/.env.example
- backend/jest.setup.js
- backend/package-lock.json
- backend/package.json
- backend/scripts/phase1-smoke.js
- backend/scripts/seed.js
- backend/scripts/test-pollution.js
- backend/scripts/verify-dev-logins.js
- backend/src/app.js
- backend/src/config/database.js
- backend/src/config/index.js
- backend/src/config/validation.js
- backend/src/controllers/Employee.controller.js
- backend/src/controllers/User.controller.js
- backend/src/controllers/auth.controller.js
- backend/src/controllers/health.controller.js
- backend/src/middleware/auth.js
- backend/src/middleware/errorHandler.js
- backend/src/middleware/rateLimit.js
- backend/src/models/session.model.js
- backend/src/routes/Employee.routes.js
- backend/src/routes/User.routes.js
- backend/src/routes/auth.routes.js
- backend/src/routes/master.routes.js
- backend/src/server.js
- backend/src/services/session.js
- backend/src/tests/auth.test.js
- backend/src/tests/foundation.test.js
- backend/src/utils/logger.js
- backend/src/utils/requestId.js
- backend/src/validators/auth.validator.js
- frontend/README.md
- frontend/proxy.conf.json
- frontend/src/app/app-routing.module.ts
- frontend/src/app/app.component.spec.ts
- frontend/src/app/core/core.module.ts
- frontend/src/app/core/guards/auth.guard.ts
- frontend/src/app/core/interceptors/auth.interceptor.spec.ts
- frontend/src/app/core/interceptors/auth.interceptor.ts
- frontend/src/app/core/models/user.model.ts
- frontend/src/app/core/services/auth.service.ts
- frontend/src/app/core/services/storage.service.ts
- frontend/src/app/features/admin/admin.module.ts
- frontend/src/app/features/admin/components/user-form/user-form.component.ts
- frontend/src/app/features/admin/employee-list.component.html
- frontend/src/app/features/admin/employee-list.component.spec.ts
- frontend/src/app/features/admin/user-list.component.html
- frontend/src/app/features/admin/user-list.component.spec.ts
- frontend/src/app/features/auth/auth.module.ts
- frontend/src/app/features/auth/forgot-password/forgot-password.component.spec.ts
- frontend/src/app/features/auth/forgot-password/forgot-password.component.ts
- frontend/src/app/features/auth/login/login.component.html
- frontend/src/app/features/auth/login/login.component.spec.ts
- frontend/src/app/features/auth/login/login.component.ts
- frontend/src/app/features/auth/reset-password/reset-password.component.spec.ts
- frontend/src/app/features/dashboard/components/dashboard-charts/dashboard-charts.component.spec.ts
- frontend/src/app/features/dashboard/components/dashboard-stats/dashboard-stats.component.spec.ts
- frontend/src/app/features/dashboard/dashboard.component.spec.ts
- frontend/src/app/features/masters/master-list.component.html
- frontend/src/app/features/masters/master-list.component.spec.ts
- frontend/src/app/layouts/auth-layout/auth-layout.component.spec.ts
- frontend/src/app/layouts/main-layout/footer/footer.component.spec.ts
- frontend/src/app/layouts/main-layout/header/header.component.spec.ts
- frontend/src/app/layouts/main-layout/main-layout.component.spec.ts
- frontend/src/app/layouts/main-layout/main-layout.component.ts
- frontend/src/app/layouts/main-layout/sidebar/sidebar.component.spec.ts
- frontend/src/app/layouts/main-layout/sidebar/sidebar.component.ts
- frontend/src/app/shared/components/confirm-dialog/confirm-dialog.component.spec.ts
- frontend/src/app/shared/components/data-table/data-table.component.spec.ts
- frontend/src/app/shared/components/data-table/data-table.component.ts
- frontend/src/app/shared/components/empty-state/empty-state.component.spec.ts
- frontend/src/app/shared/components/error-state/error-state.component.spec.ts
- frontend/src/app/shared/components/loading-spinner/loading-spinner.component.spec.ts
- frontend/src/app/shared/components/not-found/not-found.component.html
- frontend/src/app/shared/components/not-found/not-found.component.scss
- frontend/src/app/shared/components/not-found/not-found.component.spec.ts
- frontend/src/app/shared/components/not-found/not-found.component.ts
- frontend/src/app/shared/components/page-header/page-header.component.spec.ts
- frontend/src/app/shared/components/search-filter/search-filter.component.spec.ts
- frontend/src/app/shared/components/status-badge/status-badge.component.spec.ts
- frontend/src/app/shared/components/unauthorized/unauthorized.component.html
- frontend/src/app/shared/components/unauthorized/unauthorized.component.scss
- frontend/src/app/shared/components/unauthorized/unauthorized.component.spec.ts
- frontend/src/app/shared/components/unauthorized/unauthorized.component.ts
- frontend/src/app/shared/directives/permission.directive.ts
- frontend/src/app/store/auth/auth.effects.ts
- frontend/src/app/store/auth/auth.reducer.ts
- frontend/src/app/store/auth/auth.state.ts

</details>
