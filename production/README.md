# Production environment

This folder contains a production environment-variable template and setup notes. The root [`render.yaml`](../render.yaml) defines the production Render service and PostgreSQL database; these files do not provision or modify hosted resources.

Configure these values in the production host's environment settings:

- `APP_ENV=production`
- `DATABASE_URL` with the production-only PostgreSQL connection string
- `DATABASE_SSL=true` for a TLS-enabled database
- `RATE_LIMIT_SALT` with a unique, randomly generated value of at least 24 characters

Do not reuse preproduction credentials, database, or rate-limit salt. Do not commit populated environment files or secrets. The server requires TLS with certificate validation for PostgreSQL. Before accepting real enquiries, complete the production checklist in [`docs/SECURITY_ARCHITECTURE.md`](../docs/SECURITY_ARCHITECTURE.md), including verifying provider region, private database access, encryption, backups/restore, logs, retention, and account MFA. The repository's Oregon region setting is not proof of the deployed location or a legal transfer assessment.

The production service catalog and rate card is in [pricing/](./pricing/).

The production website preview is generated into [preview/](./preview/) during the build and is served at `/preview/` on the production service.
