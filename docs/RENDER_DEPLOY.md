# Deploy to Render

The Render Blueprint creates a Node web service from this repository. It serves the existing `public/` site, handles `POST /api/enquiries`, and stores enquiries and rate-limit counters in PostgreSQL. Cloudflare Pages can continue using its existing Pages Function and D1 database independently.

## Provision PostgreSQL

Create a Render PostgreSQL database in the same region as the web service. Choose a plan appropriate for the data-retention and availability requirements; free database plans, where offered, may expire and are not suitable for durable production data. Copy the database's **Internal Database URL** into the web service's `DATABASE_URL` secret. Do not commit the URL.

## Create the web service

1. In Render, create a Blueprint from this repository and select the branch to deploy.
2. Confirm the service settings from [`render.yaml`](../render.yaml): build command `npm ci && npm run build`, start command `npm start`, and health check `/healthz`.
3. Set `DATABASE_URL` to the PostgreSQL Internal Database URL. Keep `DATABASE_SSL=true` for Render PostgreSQL, or set it to `false` only for a trusted database connection that does not support TLS.
4. Render generates `RATE_LIMIT_SALT` from the Blueprint. Keep it secret and at least 24 characters. Set `APP_ENV=production` for a production deployment.
5. Deploy. At startup the service creates the tables and indexes from [`render-schema.sql`](../render-schema.sql). Confirm `/healthz` returns `200`, the homepage loads, `GET /api/enquiries` returns `405`, and a consented test enquiry returns `201`.

The database schema is applied automatically at service startup with `CREATE TABLE IF NOT EXISTS`; existing data is not dropped. Back up the database and review database plan, retention, privacy, and access settings before accepting real enquiries. The Blueprint uses Render's free web-service plan by default, which may sleep when idle; select a paid web-service plan if always-on availability is required.

## Local run

With PostgreSQL available, set `DATABASE_URL` and `RATE_LIMIT_SALT` (at least 24 characters), then run:

```sh
npm ci
npm start
```

For a local database without TLS, set `DATABASE_SSL=false`.
