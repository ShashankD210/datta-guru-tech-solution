# Datta Guru Linux pre-production starter

This folder is extracted from the latest available staging validation ZIP. It has NOT been deployed to Cloudflare. Do not provide passwords or tokens in chat.

## 1. Install prerequisites (Ubuntu/Debian/Mint)
`sudo apt update && sudo apt install -y git curl unzip ca-certificates`
Install VS Code from https://code.visualstudio.com/download and Node LTS using https://github.com/nvm-sh/nvm.

## 2. Prepare
`cd datta-guru-linux-preproduction`
`npm install`
`npm test`
`npx wrangler login`
`npx wrangler whoami`

## 3. GitHub
Create a PRIVATE GitHub repository named datta-guru-tech-solution. Do not upload your all-history backup ZIP into the live repository. Configure SSH with GitHub's official instructions. Commit this starter as a feature or staging branch.

## 4. Create separate staging resources
`npx wrangler d1 create datta-guru-staging`
Record the real D1 ID securely. In the Cloudflare Pages staging project, configure D1 binding named DB, APP_ENV=preproduction and RATE_LIMIT_SALT secret (random 24+ characters). The checked-in wrangler.toml intentionally does not contain a database ID. Use ONE authoritative configuration method and verify binding after deploy.

`npx wrangler d1 execute datta-guru-staging --local --file=./schema.sql`
After checking schema, use `--remote` instead of `--local` for staging.

## 5. Pages staging
Create a Git-integrated Cloudflare Pages project with production branch `staging` and build output `public`. Confirm that Pages Functions at functions/api/enquiries.js is deployed. Restrict staging using Cloudflare Access. Verify GET /api/enquiries returns 405 and valid same-origin POST returns 201; confirm row in staging D1.

## 6. Do not go live until
Manual browser testing, privacy and retention review, production isolation, access protection, database backup/restore and security checks pass.
