# Environment setup

The project has three environment tiers. Development is local and isolated; preproduction is for release verification with synthetic data; production is the public service. Never point a development or preproduction app at production data.

| Tier | Website | Android | iOS | Data |
|---|---|---|---|---|
| Development | Local Node service (`APP_ENV=development`) | `development` product flavor, `.development` application ID | Xcode `Debug`, `.development` bundle ID | Local PostgreSQL with synthetic data |
| Preproduction | Render `staging` service or on-premises `preproduction` systemd service (`APP_ENV=preproduction`) | `preproduction` product flavor, `.preproduction` application ID | Xcode `Preproduction`, `.preproduction` bundle ID | Separate preproduction database; synthetic data only |
| Production | Render `main` service or on-premises `production` systemd service (`APP_ENV=production`) | `production` product flavor, production application ID | Xcode `Release`, production bundle ID | Separate production database |

## Website

Copy the appropriate `deployment/environments/website/*.env.example` to `.env`, fill in the local database connection and a private random `RATE_LIMIT_SALT` of at least 24 characters, then run:

```sh
node --env-file=.env render-server.js
```

Use a local PostgreSQL database for development. `DATABASE_SSL=false` is allowed only for development. Hosted environments must use TLS (`DATABASE_SSL=true`). Do not commit `.env` or database credentials.

Render's existing `render.yaml` defines separate production and preproduction web services and databases. GitHub Actions deploys `main` to production and `staging` to preproduction only when the corresponding repository/environment variables and deploy-hook secrets are configured. The Render workflow verifies the health endpoint after requesting a deployment. Do not enable deployment until the service and health-check URLs resolve and the provider credentials are configured.

For on-premises deployment, run [`on-premises/install.sh`](./on-premises/install.sh) from the repository root. It prompts for the remote server IP or hostname and installs one selected environment per invocation. Re-run it for each environment to keep development, preproduction, and production in separate application directories, databases, systemd services, and environment files. Preproduction and production use PostgreSQL TLS with the generated CA supplied through `DATABASE_SSL_CA`.

## Android

Copy `mobile-application/android/local.properties.example` to `mobile-application/android/local.properties`, set `sdk.dir`, and configure all three `apiBaseUrl...` values to the actual HTTPS origins for the environments. Build tasks are `assembleDevelopmentDebug`, `assemblePreproductionDebug`, and `assembleProductionRelease`. Each URL must be an HTTPS origin without a path, query, or fragment.

If a URL is omitted, the app still builds but identifies the missing environment in the Contact and Reviews screens. Configure and verify the production origin before release. Production signing must use the company-controlled Android release key; keep the keystore and passwords outside source control.

## iOS

The shared `DattaGuruTechSolution` scheme uses Xcode configurations `Debug` (development), `Preproduction`, and `Release` (production). The checked-in `mobile-application/ios/Configuration/*.xcconfig` files assign an environment label and a distinct development/staging bundle identifier. They optionally include `Local.xcconfig`, which is ignored by Git.

Create `mobile-application/ios/Configuration/Local.xcconfig` with the actual HTTPS origins:

```xcconfig
DATTA_GURU_BASE_URL_DEVELOPMENT = https://your-development-host.example
DATTA_GURU_BASE_URL_PREPRODUCTION = https://your-preproduction-host.example
DATTA_GURU_BASE_URL_PRODUCTION = https://your-production-host.example
```

Alternatively, pass the matching `DATTA_GURU_BASE_URL_...` build setting to `xcodebuild`. The production origin must be confirmed before release. Apple signing, provisioning, and TestFlight/App Store distribution are separate prerequisites; do not commit signing certificates or credentials.

## Release checklist

- Confirm each origin resolves over HTTPS and serves `/contact.html`, `/api/reviews`, and `/healthz`.
- Confirm staging and development use separate databases and synthetic data.
- Build and smoke-test each environment; verify its app identifier and displayed environment.
- Confirm production website and app settings against the approved production domain.
- Sign the Android production package with the controlled release key; validate the signature and install it on a clean device.
- Sign and distribute iOS through Apple-approved TestFlight/App Store workflows.
- Publish public download links only after packages or store listings exist and are verified. No signing material, store listing, or deployment secret is included in this repository.
