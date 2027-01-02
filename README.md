# Real Estate CRM

Angular 19 and Express with MongoDB. The current application is staff-only. Authentication, a dashboard shell and partial administration screens exist. See TASKS.md for the release gates.

## Local setup

Use Node 22, npm 10 or later and an isolated development MongoDB service on 127.0.0.1 port 27017. The examples use PowerShell from the repository root. Keep ports 3000 and 4200 free.

1. Run `npm ci --prefix backend` and `npm ci --prefix frontend` using the committed locks.
2. If backend/.env does not exist, copy backend/.env.example to backend/.env. Keep NODE_ENV=development, API_PREFIX=/api/v1 and MONGODB_URI=mongodb://127.0.0.1:27017/crm_demo. Use a dedicated demo database. Never point the seed at production. Blank development keys generate temporary signing keys on each startup. For persistent sessions supply two independent random secrets, at least 32 random bytes each, via private configuration.
3. For a fresh demo database, follow the local account provisioning instructions below. Skip provisioning if your accounts already exist.
4. Run `npm run dev --prefix backend`. Check http://localhost:3000/api/v1/health/ready for HTTP 200. Development Swagger at /api-docs covers health and API metadata only.
5. In another terminal run `npm start --prefix frontend`. Open http://localhost:4200 and sign in with your configured account. The Angular development proxy sends /api to 127.0.0.1:3000. Keep the browser hostname consistent for cookies and CORS. There is no public signup. Recovery is disabled pending a delivery decision. Contact your administrator for account help.

## Local development accounts

Use the email and password from the same row in your private `backend/.env`. The example file intentionally leaves both fields blank. Passwords are local to each checkout.

| Role | Email variable | Password variable |
| --- | --- | --- |
| Super Admin | `SEED_SUPER_ADMIN_EMAIL` | `SEED_SUPER_ADMIN_PASSWORD` |
| Admin | `SEED_ADMIN_EMAIL` | `SEED_ADMIN_PASSWORD` |
| Sales Manager | `SEED_MANAGER_EMAIL` | `SEED_MANAGER_PASSWORD` |
| Sales Executive | `SEED_EXECUTIVE_EMAIL` | `SEED_EXECUTIVE_PASSWORD` |

For first-time provisioning, use four distinct fictional email addresses and unique random passwords of at least 12 characters and at most 72 UTF-8 bytes. Keep `SEED_DEV_ACCOUNTS=false` in the file. From the repository root, enable it only for the seed command in a fresh PowerShell session.

```powershell
$env:SEED_DEV_ACCOUNTS = 'true'
try { npm.cmd run seed --prefix backend }
finally { Remove-Item Env:SEED_DEV_ACCOUNTS }
```

The seed checks existing accounts and refuses password or role conflicts. Changing a local password variable does not reset a database password. Keep the application and seed on the same dedicated `crm_demo` database. Restart the backend after switching databases. Production bootstrap requires separate approval.

Run `node backend/scripts/verify-dev-logins.js` from the repository root with MongoDB running. This checks all four configured accounts through Express, including the profile role, logout cookie clearing and rejection of both credentials after logout. It updates normal login timestamps and creates revoked sessions. It never seeds or deletes data.

Git ignores local environment files, credentials, private keys, logs, coverage, browser reports and generated builds. Keep secrets out of source, docs and command output. Only the placeholder `backend/.env.example` belongs in Git.

## Verification

From backend run `npm test -- --runInBand --coverage=false --silent`. Jest ignores configured database targets and creates a fresh crm_test_ database with a random suffix per suite on loopback port 27017. It checks ownership and emptiness and removes only that database. Use a disposable local MongoDB instance with permissions for these operations.

From frontend run the following.

```powershell
.\node_modules\.bin\tsc.cmd --noEmit -p tsconfig.spec.json
npm test -- --watch=false --browsers=ChromeHeadless --progress=false
npm run build -- --configuration=production
npm run build -- --configuration=development --output-path=dist/development
```

For the integrated smoke test, leave loopback ports 3000 (API) and 4301 (dedicated Angular test server) free. The normal Angular server on port 4200 can stay running. With Chrome installed and MongoDB running, run from backend. This installs the browser driver outside the repository.

```powershell
npm install --prefix "$env:TEMP\crm-phase1-tools" --no-audit --no-fund --ignore-scripts playwright-core@1.56.1
$env:NODE_PATH="$env:TEMP\crm-phase1-tools\node_modules"
node scripts/phase1-smoke.js
```

The script generates temporary credentials, verifies seed refusal and idempotency, runs the app and development proxy, checks all roles, and removes its own random crm_demo_ database. Never share .env, logs, coverage, dist, credentials, or tokens.

## Deployment constraints

Use a same-origin HTTPS reverse proxy on loopback that overwrites forwarded headers including X-Forwarded-Proto. Restrict direct access to Express. Set NODE_ENV=production, a named MONGODB_URI, separate high-entropy JWT_SECRET and JWT_REFRESH_SECRET and explicit HTTPS CORS_ORIGIN values separated by commas. Use positive whole durations with s, m, h or d suffix up to 365 days. Defaults are 15m and 7d. Set the client API_CONFIG.BASE_URL and proxy path to match any API_PREFIX change. Swagger is disabled in production. Review existing session indexes before deployment and migrate the old expiresAt index to TTL zero under change control. Old sessions require a fresh login. No production migration or credential rotation is performed by setup.

This project is proprietary and confidential.
