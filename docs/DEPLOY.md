# Preproduction deployment — controlled release

1. Install Node.js LTS and Wrangler; `npx wrangler login`.
2. Create a separate Cloudflare Pages project named `datta-guru-tech-solution`.
3. Create a separate D1 database using `npx wrangler d1 create datta-guru-staging`.
4. Apply schema: `npx wrangler d1 execute datta-guru-staging --remote --file=./schema.sql`.
5. In Pages settings bind the corresponding D1 database to `DB`, set `APP_ENV=preproduction`, and add a unique `RATE_LIMIT_SALT` secret (random >=24 characters).
6. Configure Cloudflare edge rate limiting for POST `/api/enquiries`, bot protection and access controls; protect staging with Cloudflare Access.
7. This repository is a **Cloudflare Pages** project, not a Workers project. Set the repository root to `/`, build command to `npm run build`, and output directory to `public`.
8. Prefer Pages' native Git deployment and leave the separate custom deploy command empty. If a custom deploy command is required, use `npm run deploy`. This runs `wrangler pages deploy` for `datta-guru-tech-solution` and bundles the root `functions/` directory with `public/`. Set `CLOUDFLARE_API_TOKEN` in the build environment to a Cloudflare API token scoped to the target account with **Account → Cloudflare Pages → Edit** permission. A token that can authenticate Wrangler but lacks this permission fails with API error 10000. Never commit or share the token. For a manual CLI deployment that also runs checks, use `npm run deploy:staging`.
9. Check `GET /api/enquiries` -> 405; submit a consented test POST from the browser -> 201 and reference; query D1 via authenticated Wrangler to confirm.
10. Check headers, HTTPS, calculator, privacy, mobile layout, CSP, error paths, accessibility, and staging isolation.
11. Obtain privacy, retention, corporate-claim and incident-response signoff before public launch.

No real credentials or database data are included in this package.
