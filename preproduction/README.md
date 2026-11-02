# Preproduction environment

This folder contains a preproduction environment-variable template and setup notes. The root [`render.yaml`](../render.yaml) defines the preproduction Render service and PostgreSQL database; these files do not provision or modify hosted resources.

For deployment steps and limitations, see [RENDER_DEPLOY.md](./RENDER_DEPLOY.md).

Configure these values in the preproduction host's environment settings:

- `APP_ENV=preproduction`
- `DATABASE_URL` with the preproduction-only PostgreSQL connection string
- `DATABASE_SSL=true` for a TLS-enabled database
- `RATE_LIMIT_SALT` with a unique, randomly generated value of at least 24 characters

Use synthetic test data only. Do not reuse production credentials, database, or rate-limit salt, and do not commit populated environment files or secrets. The server requires TLS with certificate validation for PostgreSQL. Confirm the preproduction database's expiry, backup, region, access, and retention settings in Render; see the [security checklist](../docs/SECURITY_ARCHITECTURE.md).

The preproduction service catalog and rate card is in [pricing/](./pricing/).

The preproduction website preview is generated into [preview/](./preview/) during the build and is served at `/preview/` on the preproduction service.
