# Production environment

This folder contains a production environment-variable template and setup notes. The root [`render.yaml`](../render.yaml) defines the production Render service and PostgreSQL database; these files do not provision or modify hosted resources.

Configure these values in the production host's environment settings:

- `APP_ENV=production`
- `DATABASE_URL` with the production-only PostgreSQL connection string
- `DATABASE_SSL=true` for a TLS-enabled database
- `RATE_LIMIT_SALT` with a unique, randomly generated value of at least 24 characters

Do not reuse preproduction credentials, database, or rate-limit salt. Do not commit populated environment files or secrets. Confirm production hosting costs, backups, retention, and operational requirements before applying the Blueprint.

The production service catalog and rate card is in [pricing/](./pricing/).

The production website preview is generated into [preview/](./preview/) during the build and is served at `/preview/` on the production service.
