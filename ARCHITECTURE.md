# ARCHITECTURE.md

# Real Estate CRM — System Architecture & Technical Specifications

## Implemented scope as of 1 January 2027

The directory tree, patterns and entity inventory below describe the target architecture. Current features are authentication, dashboard placeholders and partial users, employees and masters. Team, audit and business collections and APIs remain planned. The backend has a session service. Other business logic remains largely in controllers. Swagger currently documents only health and API information. Lists still have different pagination envelopes.

### Session lifecycle

Angular keeps access credentials in memory. NgRx holds the current server profile and effective grants. Startup calls refresh with an HttpOnly SameSite=Strict cookie scoped to the configured auth path. Guards wait for initialization. Login consumes allowlisted internal destinations. Failed logout clears memory and state and records a non-secret local flag to suppress restoration where storage is available. Only a successful server request can revoke a remote session or clear an HttpOnly cookie.

Each login creates an independent MongoDB session. Access and refresh JWTs use separate keys and reference the same session ID. Access checks require active user and role, matching account version and role ID, and a live unrevoked session. Refresh atomically swaps the credential hash and expiry in place. Replay of a superseded signed credential revokes that session, including concurrent use across tabs. A single Angular instance shares refresh requests. Password, role and user deactivation changes invalidate prior sessions. Employee status remains separate pending the Phase 5 lifecycle decision.

### Authorization

The server caps effective grants by role even for legacy data. User and role administration requires Super Admin. Employee and master administration requires Super Admin or Admin. All protected methods also require the relevant stored action permission. Sales roles have dashboard access and no administrative access. No team-scoped employee access is inferred. Super Admin demotion and deactivation are blocked pending an approved safe transfer workflow. Production requires TLS and trusted loopback forwarding as described in README.md.

## 1. Overall System Architecture
The application uses a **Modular Monolithic MEAN Stack Architecture**, separating the frontend and backend into independent codebases (`frontend/` and `backend/`).

### Communication & Data Flow
- **Client/Server**: RESTful APIs via HTTP/HTTPS carrying JSON payloads.
- **Frontend Architecture**: Angular 19 SPA running on the browser, using a feature-based modular structure.
- **Backend Architecture**: Node.js & Express.js layered server receiving REST API requests.
- **Persistence**: MongoDB database queried using Mongoose ODM.

```text
[ Angular 19 Client ]  <---> REST API / JWT <--->  [ Node.js / Express Server ]  <--->  [ MongoDB Database ]
```

---

## 2. Frontend Architecture (Angular 19)

### Structure & Layout
The frontend resides in `/frontend` as a standalone Angular project using a feature-based organization:

```text
frontend/
  src/
    app/
      core/                  # Singleton services, guards, interceptors, core models
        guards/
        interceptors/
        services/
        models/
        constants/
      shared/                # Reusable UI elements, shared modules
        components/
        directives/
        pipes/
        models/
        utils/
        shared.module.ts
      layouts/               # App layout templates (Main Layout, Auth Layout)
      features/              # Feature modules
        auth/
        dashboard/
        leads/
        customers/
        properties/
        follow-ups/
        site-visits/
        bookings/
        employees/
        masters/
        reports/
        notifications/
        admin/
      store/                 # Global NgRx state management
      app.component.ts
      app.module.ts          # Root NgModule bootstrapping
      app-routing.module.ts
    environments/
    styles/
      _variables.scss   # Shared SCSS design tokens (colours, spacing, etc.)
      _common.scss      # Reusable global styles (reset, toasts, utilities)
    styles.scss         # Global entry point (imports partials, exports CSS vars)
```

### Global Styling Architecture
- `frontend/src/styles/_variables.scss`: Shared colours, typography, spacing, border radius, shadows and other reusable design values as SCSS variables.
- `frontend/src/styles/_common.scss`: Reusable global styles — base reset, toast classes, utility classes and accessibility skip-link.
- `frontend/src/styles.scss`: Main entry point. Imports `_variables.scss` and `_common.scss`, then re-exports all variables as CSS custom properties (`:root`) so component styles referencing `var(--primary-color)` keep working.
- Component-specific styling lives in each component's own `.component.scss` file.
- Shared SCSS variables are reused instead of repeating hardcoded design values.
- No duplication of Bootstrap or Angular Material functionality.

---

## 3. Technology Strategy & Hybrid Angular Usage

To demonstrate mastery over both classic and modern Angular 19 patterns:

- **Module Strategy**:
  - **NgModule-based Components**: `Leads`, `Customers`, `Properties`, and `Bookings`.
  - **Standalone Components**: `Dashboard` and `Notifications`.
- **State Management**:
  - **NgRx Store / Actions / Reducers / Selectors / Effects**: Used for global auth state and shared complex lead state.
  - **Signals**: Local UI state, dashboard filters, component-specific toggles.
  - **Computed Signals**: Derived metrics, filtered local lists.
  - **Angular `effect()`**: Syncing local state with external triggers or UI side-effects.
- **Asynchronous Operations**:
  - **RxJS**: API interactions, search debouncing, event streams, cancellation (`switchMap`).
  - **Subscription Handling**: `DestroyRef` & `takeUntilDestroyed`.
- **Forms**:
  - **Reactive Forms**: Standard business forms.
  - **Dynamic Forms**: Property attributes customization based on selected property type.
- **Templates**:
  - **Traditional Control Flow**: `*ngIf`, `*ngFor` in legacy-style components.
  - **Modern Control Flow**: `@if`, `@for`, `@switch` in newer components.
  - **Deferred Loading**: `@defer` for dashboard analytical charts and secondary widgets.
- **Performance**:
  - **OnPush Change Detection**: Applied across presentational and shared UI components.
  - **Lazy Loading**: Route-level lazy loading for all feature modules.

---

## 4. Backend Architecture (Node.js & Express)

### Layered Architecture
The backend resides in `/backend` using a clean 4-layer architecture:

```text
backend/
  src/
    config/           # Database, environment, and Swagger configurations
    controllers/      # HTTP request processing, response formatting
    services/         # Business logic layer
    models/           # Mongoose schemas & data models
    routes/           # API routes definition
    middleware/       # Auth, validation, error handling middleware
    validators/       # Express-validator / Joi schema validation
    utils/            # Logger, helpers, constant definitions
    app.js            # Express app configuration
    server.js         # Entry point listener
```

---

## 5. Database Architecture & Schema Design (MongoDB)
Primary collection models:
- **Users**: Authentication details, role, team mapping, active status.
- **Roles & Permissions**: Fine-grained RBAC mapping.
- **Leads**: Customer request info, status history, assigned executive, source.
- **Customers**: Converted/direct customer details, communication history.
- **Properties**: Projects, towers/buildings, property units, price, status (`Available`, `Reserved`, `Booked`, `Sold`).
- **FollowUps**: Lead/Customer follow-ups, date, status, reschedule count.
- **SiteVisits**: Customer visits, scheduled date, feedback, interest level.
- **Bookings**: Property unit reference, payment info, approval workflow status, confirmation details.
- **AuditLogs**: History tracking for critical business actions.

---

## 6. Authentication & Security Architecture
- **JWT Authentication**: Access tokens issued upon login with configurable expiration.
- **RBAC Enforcement**: Middleware layer validating permissions per endpoint.
- **Data Protection**: Password hashing via `bcrypt`, payload sanitization, HTTP parameter pollution prevention, helmet header configuration, and CORS policies.
- **Secrets Management**: Exclusively via environment variables (`.env`), explicitly excluded via `.gitignore`.

---

## 7. API Documentation Architecture
- **Swagger / OpenAPI 3.0**: Express-swagger integration serving development API docs at `/api-docs`.
