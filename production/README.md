# Production environment

This folder contains a production environment-variable template and setup notes. The root [`render.yaml`](../render.yaml) defines the Render production service and PostgreSQL database; the [on-premises installer](../deployment/on-premises/README.md) can provision the same environment on a Debian or Ubuntu server.

Configure these values in the production host's environment settings, or let the on-premises installer generate them:

- `APP_ENV=production`
- `DATABASE_URL` with the production-only PostgreSQL connection string
- `DATABASE_SSL=true` for a TLS-enabled database
- `DATABASE_SSL_CA=/etc/datta-guru/postgres-ca.crt` for the on-premises generated CA
- `RATE_LIMIT_SALT` with a unique, randomly generated value of at least 24 characters

Do not reuse preproduction credentials, database, or rate-limit salt. Do not commit populated environment files or secrets. The server requires TLS with certificate validation for PostgreSQL. Before accepting real enquiries, complete the production checklist in [`docs/SECURITY_ARCHITECTURE.md`](../docs/SECURITY_ARCHITECTURE.md), including verifying provider or on-premises network access, encryption, backups/restore, logs, retention, firewall rules, administrator access, and monitoring. The repository's Oregon region setting is not proof of the deployed location or a legal transfer assessment.

The production website preview is generated into [preview/](./preview/) during the build and is served at `/preview/` on the production service.
