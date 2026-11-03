# Render preproduction deployment

The Render Blueprint creates a Node web service and a PostgreSQL database for **testing and preproduction only**. The service serves the existing `public/` site, handles `POST /api/enquiries`, and stores enquiries and rate-limit counters in PostgreSQL. This repository is configured for Render; Cloudflare-only deployment files have been removed.

## Provision the Blueprint

1. In Render, create a Blueprint from this repository and select the `main` branch.
2. Review and apply `render.yaml`. It creates a free web service and free PostgreSQL database in Oregon; the Blueprint wires the database's internal connection string into `DATABASE_URL`. Confirm provider region, networking, TLS certificate validation, backups, logs, retention, and current plan limits in Render before processing real personal data.
3. Confirm `APP_ENV=preproduction`, generated `RATE_LIMIT_SALT`, `DATABASE_SSL=true`, build command `npm ci && npm run build`, start command `npm start`, and health check `/healthz`.
4. Confirm Render creates the web service and its dedicated PostgreSQL database. The Blueprint disables direct push-triggered web deployments; GitHub Actions deploys the `staging` branch after tests pass.
5. Configure the GitHub Environment secrets, health-check variable, and workflow as described in the [deployment workflow guide](../docs/DEPLOYMENT_WORKFLOW.md).
6. Confirm the preproduction deployment's `/healthz` returns `200`, the homepage loads, `GET /api/enquiries` returns `405`, and a consented synthetic test enquiry returns `201`.

## Preproduction limits

Render's free PostgreSQL database is limited to 1 GB and expires 30 days after creation; after the grace period, Render deletes the database and its data. Free web services sleep after inactivity and can take about a minute to wake. Use synthetic/test enquiries only, do not store production or sensitive data, and export anything needed before the database expires. This setup is not production-ready. Review cost, retention, privacy, and backup requirements before changing plans or accepting real enquiries.

The deployment workflow applies and verifies the schema before a web deployment. The app also reapplies it at startup with `CREATE TABLE IF NOT EXISTS`; existing tables and rows are not dropped. Standalone schema application is available from the workflow's manual dispatch options.

## Local test

With PostgreSQL available, set `DATABASE_URL` and `RATE_LIMIT_SALT` (at least 24 characters), then run:

```sh
npm ci
npm start
```

The application requires TLS for its database connection and validates certificates using Node.js defaults. Use a TLS-enabled database with a certificate trusted by the runtime. Do not disable certificate validation to work around a provider or certificate problem.
