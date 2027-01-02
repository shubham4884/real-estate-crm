# CRM frontend

Use Angular 19 with Node 22. Run npm ci then npm start in this directory. The development proxy forwards /api to the local backend on port 3000. The base URL lives in src/app/core/constants/app.constants.ts. Production needs a same-origin reverse proxy.

See ../README.md for demo accounts, the two builds, spec typecheck, ChromeHeadless tests and four-role smoke test. See ../ARCHITECTURE.md for NgRx session state and ../CLAUDE.md for component conventions.
