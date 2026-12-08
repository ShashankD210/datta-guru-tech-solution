# Environment details

This document is the operational reference for the website and its mobile-app environment configuration. Keep development, preproduction, and production isolated at all times. Never use production credentials or production data in development or preproduction. The cross-environment naming and promotion contract is maintained in [`ENVIRONMENT_INTEGRATION.md`](./ENVIRONMENT_INTEGRATION.md) and checked by `npm run env:integration:check`.

## Environment matrix

| Environment | Website branch | Website service | Database | TLS | Purpose |
|---|---|---|---|---|---|
| Development | Local working tree | Local Node service | Local PostgreSQL with synthetic data | `DATABASE_SSL=false` allowed | Development and debugging |
| Preproduction | `staging` | Render service or `datta-guru-tech-solution-preproduction` on-premises | Dedicated Render or on-premises PostgreSQL 16 database | Required | Release verification with synthetic data |
| Production | `main` | Render service or `datta-guru-tech-solution-production` on-premises | Dedicated Render or on-premises PostgreSQL 16 database | Required | Public service |

The Render service and database definitions are maintained in [`render.yaml`](../render.yaml). The on-premises workflow is documented in [`on-premises/README.md`](./on-premises/README.md). The mobile-app flavors and iOS configurations are described in [`ENVIRONMENTS.md`](./ENVIRONMENTS.md).

## Recommended environment improvements

The checked-in configuration establishes environment separation and safe deployment defaults. The following operational checks are recommended before relying on each environment:

- **Development:** Use only a local, isolated database with synthetic data and a unique private `RATE_LIMIT_SALT`. Keep `DATABASE_SSL=false` limited to local development; never copy development credentials or data into another environment.
- **Preproduction:** Continue using its dedicated database, TLS, synthetic data, and unique salt. The Render service currently uses the `free` plan while production uses `starter`; assess whether preproduction's availability and resource limits are sufficient for release verification, and use a production-like plan when reliable performance testing is required. Confirm database backup, retention, and expiry settings with the hosting provider.
- **Production:** Keep deployment from `main` manually gated and schema changes separately controlled. Verify that branch protection, required CI checks, and production approval are enabled in GitHub. Confirm backup and restore procedures, monitoring and alerting, and documented recovery objectives with the hosting provider or on-premises operator.
- **Across environments:** Keep Node.js and PostgreSQL versions aligned, but retain separate databases, credentials, and rate-limit salts. Confirm the configured hosting region meets latency and data-residency requirements. Website content changes should continue to flow through `public/` and the preview build so all environment previews remain consistent.

These are operational recommendations, not proof that external Render or GitHub settings are configured. Verify them in the hosting and repository control planes before production use.

## Complete environment configuration

The same environment names are used consistently across the website, Android app, and iOS app:

| Environment | Website `APP_ENV` | Android flavor | Android application ID | iOS configuration | iOS bundle ID |
|---|---|---|---|---|---|
| Development | `development` | `development` | `in.dattaguru.techsolution.development` | `Debug` / `Development.xcconfig` | `in.dattaguru.techsolution.development` |
| Preproduction | `preproduction` | `preproduction` | `in.dattaguru.techsolution.preproduction` | `Preproduction.xcconfig` | `in.dattaguru.techsolution.preproduction` |
| Production | `production` | `production` | `in.dattaguru.techsolution` | `Release` / `Production.xcconfig` | `in.dattaguru.techsolution` |

Each mobile environment must point to the matching website origin. Do not use a production URL in a development or preproduction build.

Each website environment serves separate role-specific login entry points: `login-vendor.html`, `login-client.html`, and `login-customer.html`. These are currently secure UI shells only; no credentials are transmitted or stored until an approved authentication provider and backend session design are configured.

## Runtime requirements

- Node.js 22 LTS.
- npm 10 or newer.
- PostgreSQL 16 for hosted or on-premises databases.
- A private `RATE_LIMIT_SALT` containing at least 24 characters.
- An accessible PostgreSQL connection for any running website service.

The repository records the Node version in [`.nvmrc`](../.nvmrc) and enforces the Node/npm range in [`package.json`](../package.json). Install dependencies with:

```sh
npm ci
```

## Website variables

| Variable | Development | Preproduction / Production | Notes |
|---|---|---|---|
| `APP_ENV` | `development` | `preproduction` or `production` | Controls environment-specific behavior and validation |
| `PORT` | Optional, defaults to `10000` | Provided by the hosting platform | The service listens on all interfaces when started normally |
| `DATABASE_URL` | Local PostgreSQL URL | Render connection string or on-premises PostgreSQL URL | Keep credentials out of Git; the on-premises installer generates this value remotely |
| `DATABASE_SSL` | `false` or `true` | Must be `true` for preproduction/production | Hosted and on-premises preproduction/production connections require TLS |
| `DATABASE_SSL_CA` | Optional | Optional path to the on-premises PostgreSQL CA | The on-premises installer generates this for preproduction/production; do not commit it |
| `RATE_LIMIT_SALT` | Private random value | Unique private random value per environment | Never reuse between environments or commit it |

Templates are available at:

- [`development.env.example`](./environments/website/development.env.example)
- [`preproduction.env.example`](./environments/website/preproduction.env.example)
- [`production.env.example`](./environments/website/production.env.example)

For local development:

```sh
cp deployment/environments/website/development.env.example .env
# Fill in DATABASE_URL and RATE_LIMIT_SALT in .env.
node --env-file=.env render-server.js
```

Do not commit `.env`. The application validates `DATABASE_URL`, `RATE_LIMIT_SALT`, the selected `APP_ENV`, and hosted TLS settings during startup.

## Android configuration

Android configuration is stored in [`mobile-application/android/app/build.gradle.kts`](../mobile-application/android/app/build.gradle.kts). Copy [`local.properties.example`](../mobile-application/android/local.properties.example) to `local.properties` and set the local SDK path plus all three website origins:

```properties
sdk.dir=/path/to/Android/Sdk
apiBaseUrlDevelopment=https://development-host.example
apiBaseUrlPreproduction=https://preproduction-host.example
apiBaseUrlProduction=https://production-host.example
```

The Gradle configuration accepts only HTTPS origins without a path, query string, or fragment. Use these build tasks:

| Environment | Debug / release task | Expected application ID |
|---|---|---|
| Development | `assembleDevelopmentDebug` | `in.dattaguru.techsolution.development` |
| Preproduction | `assemblePreproductionDebug` | `in.dattaguru.techsolution.preproduction` |
| Production | `assembleProductionRelease` | `in.dattaguru.techsolution` |

Development and preproduction can be installed alongside production because they use distinct application IDs. Production releases must use the company-controlled signing key; keep the keystore and passwords outside the repository.

## iOS configuration

iOS environment mappings are stored in [`mobile-application/ios/Configuration/`](../mobile-application/ios/Configuration/) and the project uses the following configurations:

| Environment | Xcode configuration | Required base URL setting |
|---|---|---|
| Development | `Debug` | `DATTA_GURU_BASE_URL_DEVELOPMENT` |
| Preproduction | `Preproduction` | `DATTA_GURU_BASE_URL_PREPRODUCTION` |
| Production | `Release` | `DATTA_GURU_BASE_URL_PRODUCTION` |

Create the ignored file `mobile-application/ios/Configuration/Local.xcconfig` with the actual HTTPS origins:

```xcconfig
DATTA_GURU_BASE_URL_DEVELOPMENT = https://development-host.example
DATTA_GURU_BASE_URL_PREPRODUCTION = https://preproduction-host.example
DATTA_GURU_BASE_URL_PRODUCTION = https://production-host.example
```

The shared `DattaGuruTechSolution` scheme maps `Debug` to development, `Preproduction` to preproduction, and `Release` to production. Apple signing certificates, provisioning profiles, and distribution credentials must remain outside source control.

## Validation

Run the standard build and smoke-test workflow from the repository root:

```sh
npm test
```

This builds both environment previews, checks the JavaScript modules for syntax errors, and runs the render smoke tests covering static pages, security headers, API validation, rate limiting, reviews, persistence behavior, and health checks.

Useful focused checks are:

```sh
npm run build:previews
node --check render-server.js
node tests/render-smoke.mjs
```

The smoke tests use an in-memory test database adapter. A successful smoke test does not replace verifying connectivity to the actual environment database.

## Deployment boundaries

- Production deploys from `main` and preproduction deploys from `staging`.
- Render Blueprint deployment is disabled by default with `autoDeploy: false`.
- GitHub Actions deployment requires the environment-scoped variables, deploy hooks, and approval settings described in [`DEPLOYMENT_WORKFLOW.md`](./DEPLOYMENT_WORKFLOW.md).
- On-premises deployment uses [`on-premises/install.sh`](./on-premises/install.sh), prompts for a remote IP/hostname, and creates one isolated systemd service and application directory per environment.
- Apply database schema changes only to the intended environment. Use [`render-schema.sql`](../render-schema.sql) through the documented schema workflow.
- Confirm `/healthz`, `/contact.html`, and `/api/reviews` on the target origin before accepting a deployment.
- For Android, verify the selected flavor, application ID, API origin, signing configuration, and displayed environment label.
- For iOS, verify the selected Xcode configuration, bundle ID, base URL, signing profile, and displayed environment label.

## Troubleshooting

### `npm: command not found`

Install or activate Node.js 22, then confirm both tools are available:

```sh
node --version
npm --version
```

The repository requires Node 22 and npm 10 or newer.

### `DATABASE_SSL must be true for hosted environments`

Set `DATABASE_SSL=true` in preproduction and production. Only local development may use `false`. On-premises installations also set `DATABASE_SSL_CA` to the generated PostgreSQL CA path; do not disable certificate validation.

### `RATE_LIMIT_SALT must contain at least 24 characters`

Set a private, high-entropy value for the selected environment. Do not copy a value from another environment.

### Health check fails

Check that `DATABASE_URL` is valid, the database is reachable from the service, the schema has been applied, and the service is listening on the platform-provided `PORT`.

### Cybersecurity news refresh is unavailable

The preview build retains the last cached [`public/cyber-news-feed.json`](../public/cyber-news-feed.json) snapshot when external feeds cannot be reached. Restore outbound access and run `npm run build:previews` to refresh it.

## Security rules

- Never commit `.env`, database URLs containing credentials, signing keys, deploy hooks, or API tokens.
- Use separate databases and rate-limit salts for every environment.
- Use synthetic data in development and preproduction.
- Keep Android keystores, iOS certificates, provisioning profiles, and passwords outside source control.
