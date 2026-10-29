# Datta Guru Tech Solution — GitHub-ready staging source

This repository consolidates the **latest pre-production website**, Pages Functions, D1 SQL schema, smoke tests, and earlier audit documentation into **one source tree**. Historical ZIP backups remain outside Git to avoid duplicated/conflicting deployable versions.

## Getting started on Linux

1. Extract this ZIP and open the folder in VS Code.
2. Install Node.js LTS and Git. Run `npm ci`, then `npm test` (or `npm run build`).
3. Run `npx wrangler login` and `npx wrangler d1 create datta-guru-staging-db`.
4. Set the D1 binding `DB` to the newly created staging database. Configure secret `RATE_LIMIT_SALT` (at least 24 random characters). Do not commit secrets.
5. Apply `schema.sql` to the **staging** D1 database only after reviewing the SQL: `npx wrangler d1 execute datta-guru-staging-db --remote --file=./schema.sql`.
6. Set up a **Cloudflare Pages** project with **staging** as the deployment branch, repository root `/`, build command `npm run build`, and output directory `public`. Keep the Pages Functions source in the root `functions/` directory. Prefer native Git deployment and leave the separate custom deploy command empty. If using `npm run deploy`, configure `CLOUDFLARE_API_TOKEN` with **Account → Cloudflare Pages → Edit** permission scoped to the target account. Do not use `npx wrangler deploy` (that is for Workers). Restrict staging access.
7. Perform live enquiry, browser, D1, security and backup/restore tests before approving production.

## Render deployment

For a Render web service with PostgreSQL-backed enquiry submissions, follow [the Render deployment guide](./docs/RENDER_DEPLOY.md) and create the service from `render.yaml`.

## GitHub upload

Create a **private, empty** repository named `datta-guru-tech-solution` (do not initialize it with a README), then from this folder:

```bash
git init
git add .
git commit -m "Initial consolidated staging source"
git branch -M main
git remote add origin git@github.com:YOUR_USERNAME/datta-guru-tech-solution.git
git push -u origin main
git switch -c staging
git push -u origin staging
```

**Safety:** The included `wrangler.toml` is staging-only. The production configuration in `config/` is a template, not an active deployment configuration. Never bind the staging Pages project to production D1.

## Verification limits

Automated syntax and mock API checks do not establish live Cloudflare functionality or security certification. See `VERIFICATION_REPORT.md`.
