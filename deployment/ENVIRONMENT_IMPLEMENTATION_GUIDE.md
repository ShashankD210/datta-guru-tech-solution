# Environment implementation guide

This guide is the execution plan for implementing Datta Guru Tech Solution across development, preproduction, production, on-premises servers, Android, and iOS.

The implementation rule is isolation with controlled promotion:

```text
development -> staging / preproduction -> main / production
```

Use the same tested commit at every stage. Never share production credentials, databases, signing keys, rate-limit salts, or customer data with another environment.

## 1. Confirm prerequisites

Install or provision the following before starting:

- Node.js 22 LTS and npm 10 or newer.
- PostgreSQL 16 for each running website environment.
- Git and access to the repository.
- SSH key authentication and passwordless sudo for on-premises installation.
- Android Studio, Android SDK Platform 35, JDK 17, and Gradle 8.9 for Android.
- macOS, Xcode 15 or newer, and iOS 16 or newer for iOS.

Confirm the web runtime version:

```sh
node --version
npm --version
```

The required versions are declared in [`.nvmrc`](../.nvmrc) and [`package.json`](../package.json).

## 2. Obtain and inspect the source

Clone the repository and enter its root:

```sh
git clone https://github.com/ShashankD210/datta-guru-tech-solution.git
cd datta-guru-tech-solution
git status --short --branch
```

Install exact locked dependencies:

```sh
npm ci
```

Review the environment contract in [`environment-contract.json`](./environment-contract.json) before creating infrastructure.

The repository structure uses [`public/`](../public/) as the canonical website source and generates complete environment bundles into `development/preview/`, `preproduction/preview/`, and `production/preview/`. Do not edit generated preview files directly; change the matching file under `public/` and rebuild.

## 3. Configure development

Create a local PostgreSQL database containing synthetic data. Then create the local environment file:

```sh
cp deployment/environments/website/development.env.example .env
```

Set at least these values in `.env`:

```dotenv
APP_ENV=development
PORT=10000
DATABASE_URL=postgresql://user:password@localhost:5432/datta_guru_development
DATABASE_SSL=false
RATE_LIMIT_SALT=use-a-private-random-value-at-least-24-characters
```

Apply the schema and start the service:

```sh
npm run db:apply
npm start
```

Verify `http://localhost:10000/healthz`, the home page, `/contact.html`, `/api/reviews`, and the three role pages: `/login-vendor.html`, `/login-client.html`, and `/login-customer.html`.

Do not enter real credentials into the role pages yet. They are currently secure UI shells and do not connect to an authentication backend.

## 4. Run local validation before promotion

Run the complete deterministic test workflow:

```sh
npm test
```

The workflow validates environment templates, integration parity, installer syntax, generated previews, JavaScript syntax, security/API behavior, persistence behavior, rate limiting, and health-check behavior.

Run focused checks when troubleshooting:

```sh
npm run env:check
npm run env:integration:check
npm run installer:check
npm run build:previews:test
node tests/render-smoke.mjs
git diff --check
```

The preview build creates all three environment folders. Use `find development/preview preproduction/preview production/preview -type f` to inspect the generated files.

Use `npm run build:previews` only when intentionally refreshing the cybersecurity feed. The test-specific preview command uses the committed snapshot and does not modify tracked feed data.

## 5. Configure mobile environments

### Android

Copy the local Android configuration and set all three HTTPS origins:

```sh
cp mobile-application/android/local.properties.example mobile-application/android/local.properties
```

Set `sdk.dir`, `apiBaseUrlDevelopment`, `apiBaseUrlPreproduction`, and `apiBaseUrlProduction` in the copied file. Build each flavor:

```sh
gradle :app:assembleDevelopmentDebug
gradle :app:assemblePreproductionDebug
gradle :app:assembleProductionRelease
```

Confirm the application IDs remain distinct for development and preproduction. Production must be signed with the company-controlled release key. Never commit `local.properties`, keystores, or passwords.

### iOS

Create the ignored local file `mobile-application/ios/Configuration/Local.xcconfig` with the three `DATTA_GURU_BASE_URL_...` settings documented in [`ios/README.md`](../mobile-application/ios/README.md). Do not commit this file. Build the shared scheme using `Debug` for development, `Preproduction` for staging, and `Release` for production:

```sh
xcodebuild -project mobile-application/ios/DattaGuruTechSolution.xcodeproj \
  -scheme DattaGuruTechSolution \
  -configuration Preproduction \
  -sdk iphonesimulator build
```

Verify bundle IDs, base URLs, signing profiles, and environment labels before distribution.

## 6. Provision preproduction

Choose one hosting path.

### Render

1. Apply the Blueprint in [`render.yaml`](../render.yaml).
2. Confirm the preproduction web service and its dedicated PostgreSQL 16 database exist.
3. Confirm `APP_ENV=preproduction`, `DATABASE_SSL=true`, and a generated private `RATE_LIMIT_SALT`.
4. Create the Render deploy hook and the HTTPS `/healthz` URL.
5. Configure the GitHub `preproduction` Environment with `RENDER_DEPLOY_HOOK` and `HEALTHCHECK_URL`.
6. Set repository variable `ENABLE_PREPRODUCTION_DEPLOY=true` only after the previous settings are verified.
7. Promote the tested commit to the `staging` branch.
8. Confirm CI, deployment, `/healthz`, static pages, APIs, and all three role pages.

### On-premises

Run the installer from the repository root:

```sh
chmod +x deployment/on-premises/install.sh
deployment/on-premises/install.sh --dry-run
deployment/on-premises/install.sh
```

When prompted, provide the remote IP/hostname, SSH account and port, `preproduction`, repository URL, `staging` branch, and the approved application port. The installer creates a separate application directory, PostgreSQL database, TLS material, environment file, and systemd service. Put the service behind approved HTTPS reverse-proxy infrastructure before exposing it.

## 7. Promote to production

Before production promotion:

1. Confirm preproduction smoke tests and manual acceptance checks passed.
2. Confirm production backups, DNS, TLS, monitoring, firewall, and rollback ownership.
3. Confirm production uses its own PostgreSQL database and credentials.
4. Merge or promote the exact tested commit from `staging` to `main`.
5. Configure the protected GitHub `production` Environment with required reviewers.
6. Configure its deploy hook and full HTTPS `/healthz` URL.
7. Set `ENABLE_PRODUCTION_DEPLOY=true` only after the approval gate is active.
8. Approve the production job and wait for the health check.
9. Verify the production origin, `/contact.html`, `/api/reviews`, `/healthz`, and all role entry pages.

For on-premises production, run the installer with `production` and `main` on the approved server. For an existing installation, use `--upgrade`; it performs a fast-forward-only Git update and does not overwrite local server changes.

## 8. Apply database schema changes safely

Prefer backward-compatible, idempotent schema changes. Apply only to the intended environment:

```sh
DATABASE_URL='postgresql://...' npm run db:apply
```

For hosted environments, use the documented manual GitHub Actions schema operation in [`DEPLOYMENT_WORKFLOW.md`](./DEPLOYMENT_WORKFLOW.md), with the matching environment-scoped secret. Never use a production `DATABASE_URL` while testing development or preproduction.

## 9. Rollback procedure

If a release is unhealthy:

1. Stop approving further deployments.
2. Capture `/healthz`, service logs, deployment logs, and the failing commit.
3. Revert or redeploy the last known-good commit through the normal protected promotion path.
4. Do not manually edit production source files.
5. Restore the database only under the approved backup/restore procedure; do not run destructive SQL as an emergency shortcut.
6. Re-run smoke checks and verify the environment boundary after recovery.

For on-premises services, inspect status with:

```sh
systemctl status datta-guru-production.service
journalctl -u datta-guru-production.service --no-pager -n 200
curl --fail http://127.0.0.1:10000/healthz
```

Replace `production` and the port with the selected environment values.

## 10. Final acceptance checklist

- [ ] Runtime versions match Node 22 and npm 10 or newer.
- [ ] `npm test` passes from a clean checkout.
- [ ] Environment integration check passes.
- [ ] Development, preproduction, and production use separate databases and secrets.
- [ ] Preproduction uses `staging`; production uses `main`.
- [ ] HTTPS and PostgreSQL TLS are enabled for hosted/preproduction/production services.
- [ ] `/healthz`, `/contact.html`, and `/api/reviews` work on the target origin.
- [ ] Vendor, client, and customer login entry pages are present.
- [ ] Android flavor and iOS configuration point to the matching origin.
- [ ] Production signing material is stored outside Git.
- [ ] Backups, monitoring, DNS, firewall, reverse proxy, and rollback ownership are confirmed.
- [ ] No `.env`, credentials, tokens, signing files, or customer data are committed.
