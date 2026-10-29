# Datta Guru Tech Solution — Render preproduction

This repository contains the website, a Node.js enquiry API, PostgreSQL schema, tests, and a Render Blueprint for **testing and preproduction only**.

## Deploy

Create a Render Blueprint from the `main` branch and review `render.yaml`. It provisions:

- A free Render web service that serves `public/` and handles `POST /api/enquiries`.
- A free PostgreSQL database connected to the service as `DATABASE_URL`.
- A generated `RATE_LIMIT_SALT` secret and `APP_ENV=preproduction`.

Follow [the Render preproduction guide](./docs/RENDER_DEPLOY.md) for deployment checks and limitations. Render's free PostgreSQL expires after 30 days and is later deleted; use synthetic data only. This setup is not production-ready.

## Local checks

```sh
npm ci
npm run build
```

For local service testing, provide a PostgreSQL `DATABASE_URL` and a `RATE_LIMIT_SALT` of at least 24 characters, then run `npm start`. Set `DATABASE_SSL=false` only for a trusted local database without TLS.
