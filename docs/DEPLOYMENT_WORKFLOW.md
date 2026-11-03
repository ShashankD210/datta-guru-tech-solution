# GitHub Actions and Render deployment workflow

The [`Deploy Render environments`](../.github/workflows/deploy.yml) workflow provides three operations:

1. **Preproduction:** pushes to `staging` run CI, apply and verify the preproduction schema, request a Render deployment, and poll `/healthz`.
2. **Production:** pushes to `main` run CI and wait for approval in the protected `production` GitHub Environment. After approval, the workflow applies and verifies the production schema, requests the Render deployment, and polls `/healthz`.
3. **Database schema:** manually dispatch the workflow and select `database-preproduction` or `database-production` to apply and verify the schema without deploying the web service. Production schema work uses the same approval-gated environment.

Render remains responsible for creating the PostgreSQL instances defined in [`render.yaml`](../render.yaml). The workflow does not create or delete databases. Schema application uses `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`, then verifies the required tables. The application also applies this idempotent schema at startup.

## One-time setup

1. Apply the Render Blueprint and confirm both web services and their separate databases exist. Create a Render deploy hook for each web service.
2. In GitHub, create the **`preproduction`** and **`production`** Environments.
3. Add these environment-scoped **secrets** to each environment:
   - `RENDER_DEPLOY_HOOK`: that environment's Render web-service deploy-hook URL.
   - `DATABASE_URL`: that environment's PostgreSQL connection string.
4. Add this environment-scoped **variable**:
   - `HEALTHCHECK_URL`: the full HTTPS URL to that service's `/healthz` endpoint.
5. Add required reviewers to the GitHub **`production`** Environment. A production job can otherwise run without a manual approval gate.
6. Confirm the database connection string is reachable from GitHub Actions and uses TLS certificate validation. Render internal database URLs are not reachable from GitHub-hosted runners; use the external connection URL and configure network access narrowly. Do not broadly allowlist GitHub's changing hosted-runner address ranges. If a safe narrow allowlist is unavailable, use a controlled self-hosted runner or leave database changes to the Render-hosted application startup.
7. Disable direct push-triggered deploys in Render; the Blueprint sets `autoDeploy: false` for both web services so GitHub Actions is the deployment trigger.

Never put secret values in workflow files, commits, or logs. Keep the production and preproduction secrets scoped to their matching GitHub Environments.

## Running and monitoring

- A push to `staging` deploys preproduction after tests pass.
- A push to `main` starts a production job that pauses for the `production` Environment reviewer.
- Use **Actions → Deploy Render environments → Run workflow** on `staging` to deploy preproduction or apply its schema; run it on `main` for production operations. The workflow restricts each target to its matching branch.
- Confirm each deployment job's final `/healthz` check passes. The Render service also uses `/healthz` as its platform health check.
- Schema changes must be backward-compatible with the currently running application because the app applies the schema at startup. Review any future non-idempotent or destructive database change separately and require a backup/restore plan before deployment.
