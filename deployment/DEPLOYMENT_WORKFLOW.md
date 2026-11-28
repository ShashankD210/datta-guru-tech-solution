# GitHub Actions and Render deployment workflow

This document covers the hosted Render path only. On-premises deployments are operator-initiated through [`on-premises/install.sh`](./on-premises/install.sh); they do not use Render deploy hooks or this GitHub Actions workflow.

The [`Deploy Render environments`](../.github/workflows/deploy.yml) workflow provides three operations:

1. **Preproduction:** when enabled, pushes to `staging` run CI, request a Render deployment, and poll `/healthz`.
2. **Production:** when enabled, pushes to `main` run CI and wait for approval in the protected `production` GitHub Environment. After approval, the workflow requests the Render deployment and polls `/healthz`.
3. **Database schema:** manually dispatch the workflow and select `database-preproduction` or `database-production` to apply and verify the schema without deploying the web service. Production schema work uses the same approval-gated environment.

Render remains responsible for creating the PostgreSQL instances defined in [`render.yaml`](../render.yaml). The workflow does not create or delete databases. Hosted runtime services verify the required schema at startup but do not apply migrations. Run the matching standalone schema operation with a controlled database connection before the first deployment and after schema changes. The standalone schema operation uses `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`, then verifies the required tables.

## One-time setup

1. Apply the Render Blueprint and confirm both web services and their separate databases exist. Create a Render deploy hook for each web service.
2. In GitHub, create the **`preproduction`** and **`production`** Environments.
3. Add these environment-scoped **secrets** to each environment:
   - `RENDER_DEPLOY_HOOK`: that environment's Render web-service deploy-hook URL.
4. Add this environment-scoped **variable**:
   - `HEALTHCHECK_URL`: the full HTTPS URL to that service's `/healthz` endpoint.
5. Add required reviewers to the GitHub **`production`** Environment. A production job can otherwise run without a manual approval gate.
6. Add repository Actions variables `ENABLE_PREPRODUCTION_DEPLOY=true` and `ENABLE_PRODUCTION_DEPLOY=true` only after their matching environment secrets and variables are configured. Deploy jobs remain skipped until the corresponding flag is enabled. Keep Render's `autoDeploy: false`; GitHub Actions is the deployment trigger.
7. For standalone schema operations only, add the matching environment-scoped `DATABASE_URL` secret. The GitHub-hosted runner must be able to reach it using TLS. Render internal database URLs are not reachable from GitHub-hosted runners; use a controlled self-hosted runner or let the app apply the schema at startup if external access cannot be configured safely.

Never put secret values in workflow files, commits, or logs. Keep the production and preproduction secrets scoped to their matching GitHub Environments.

## Running and monitoring

- A push to `staging` deploys preproduction after tests pass and `ENABLE_PREPRODUCTION_DEPLOY` is `true`.
- A push to `main` starts a production job only when `ENABLE_PRODUCTION_DEPLOY` is `true`, and pauses for the `production` Environment reviewer.
- Use **Actions → Deploy Render environments → Run workflow** on `staging` to deploy preproduction or apply its schema; run it on `main` for production operations. The workflow restricts each target to its matching branch.
- Confirm each deployment job's final `/healthz` check passes. The Render service also uses `/healthz` as its platform health check.
- Schema changes must be backward-compatible with the currently running application because the app applies the schema at startup. Review any future non-idempotent or destructive database change separately and require a backup/restore plan before deployment.
