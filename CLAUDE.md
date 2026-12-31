# CLAUDE.md

## 1. Project Objective
Build a professional Real Estate CRM application using the MEAN stack, following industry-standard development practices. Prioritize quality, security, maintainability and scalability over development speed.

## 2. Technology Stack
Maintain the frontend and backend as separate applications inside dedicated frontend/ and backend/ directories. Each application must have its own dependencies, configuration, package.json and execution scripts.
Frontend:
- Angular 19 and TypeScript
- Angular Material, Bootstrap and SCSS
- RxJS, NgRx and Signals
- Both NgModule-based and Standalone Components
- Modern Angular features supported in Angular 19

Backend:
- Node.js and Express.js
- JavaScript
- MongoDB and Mongoose
- JWT authentication and RBAC
- Swagger API documentation

## 3. Architecture Rules
- Follow feature-based modular architecture in Angular.
- Follow layered architecture in Node.js.
- Maintain proper separation of concerns.
- Use reusable components, services, middleware and utility functions.
- Follow ARCHITECTURE.md once finalized.
- Do not introduce unnecessary architectural complexity.

## 4. Angular Development Rules
- Every UI component MUST have four separate files: .component.ts, .component.html, .component.scss and .component.spec.ts.
- Use templateUrl and styleUrls in the component decorator.
- Write meaningful unit tests.
- Use both traditional NgModule-based and modern standalone approaches.
- Use NgRx for appropriate complex shared state.
- Use Signals for appropriate local and derived state.
- Use RxJS for asynchronous operations and API communication.
- Use modern Angular features only when supported in Angular 19.
- Prefer stable features supported in Angular 19.
- Do not use features introduced in Angular 20 or later.
- Do not use experimental features without explicit approval.
- Explicitly specify standalone true or false where appropriate.
- Do not force any technology into unnecessary use cases.
- Follow consistent UI design and responsive development practices.

## 5. Backend Development Rules
- Separate routes, controllers, services, models, middleware, validators, configuration and database connections.
- Keep controllers focused on request and response handling.
- Keep business logic inside services.
- Implement centralized error handling.
- Implement request validation, authentication and authorization.
- Follow REST API standards.
- Use consistent API response structures and appropriate HTTP status codes.

## 6. Security Rules
- Never hardcode credentials or secrets.
- Maintain environment variables and an .env.example file.
- Exclude .env files containing secrets from version control using .gitignore. Maintain .env.example with placeholder values only.
- Validate and sanitize incoming data.
- Enforce authorization on the backend.
- Never expose sensitive information in API responses or logs.

## 7. Code Quality Rules
- Write clean, readable and maintainable code.
- Avoid unnecessary dependencies and duplicate logic.
- Follow consistent naming conventions.
- Write meaningful comments where necessary.
- Include appropriate unit and integration tests.
- Verify compatibility before installing dependencies.

## 8. Task Execution Rules
- Follow REQUIREMENTS.md, ARCHITECTURE.md and TASKS.md.
- Do not implement features outside the approved scope.
- Do not make major architectural changes without approval.
- Complete and verify each task before marking it completed.
- Never mark an untested or incomplete feature as completed.
- Report errors and blockers instead of silently bypassing them.
- Do not execute destructive commands without approval.

## 9. Documentation Rules
- Maintain technical documentation alongside implementation.
- Update TASKS.md after completing each implementation task.
- Document important architectural decisions.
- Maintain setup and execution instructions in README.md.

## 10. Completion Reporting
After each implementation phase, report:
- Tasks completed
- Files created or modified
- Tests performed and results
- Pending tasks
- Known issues or blockers
