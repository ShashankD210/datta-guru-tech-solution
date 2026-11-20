# Preproduction environment

This folder contains a preproduction environment-variable template and setup notes. The root [`render.yaml`](../render.yaml) defines the Render preproduction service and PostgreSQL database; the [on-premises installer](../deployment/on-premises/README.md) can provision the same environment on a Debian or Ubuntu server.

For deployment steps and limitations, see the [Render preproduction guide](../deployment/PREPRODUCTION_RENDER.md).

Configure these values in the preproduction host's environment settings, or let the on-premises installer generate them:

- `APP_ENV=preproduction`
- `DATABASE_URL` with the preproduction-only PostgreSQL connection string
- `DATABASE_SSL=true` for a TLS-enabled database
- `DATABASE_SSL_CA=/etc/datta-guru/postgres-ca.crt` for the on-premises generated CA
- `RATE_LIMIT_SALT` with a unique, randomly generated value of at least 24 characters

Use synthetic test data only. Do not reuse production credentials, database, or rate-limit salt, and do not commit populated environment files or secrets. The server requires TLS with certificate validation for PostgreSQL. Confirm the preproduction database's expiry, backup, region, access, and retention settings in Render, or the equivalent backup, firewall, access, and restore controls on-premises; see the [security checklist](../docs/SECURITY_ARCHITECTURE.md).

The preproduction website preview is generated into [preview/](./preview/) during the build and is served at `/preview/` on the preproduction service.
