# Pre-deployment audit — 2026-10-29

Scope: local static inspection of latest rebuilt source, not a live Cloudflare test.

## Automated checks

| Environment | Check | Result |
|---|---|---|
| production | index.html | PASS |
| production | styles.css | PASS |
| production | calculator.js | PASS |
| production | enquiry.js | PASS |
| production | schema.sql | PASS |
| production | _headers | PASS |
| production | _routes.json | PASS |
| production | functions/api/enquiries.js | PASS |
| production | JS syntax calculator.js | PASS |
| production | JS syntax enquiry.js | PASS |
| production | JS syntax functions/api/enquiries.js | PASS |
| production | SQLite schema parse | PASS |
| production | Navigation targets | PASS |
| production | Routes JSON | PASS |
| production | Atomic rate limiting | FAIL / ACTION REQUIRED |
| production | No public schema/sql in deploy root | FAIL / ACTION REQUIRED |
| preproduction | index.html | PASS |
| preproduction | styles.css | PASS |
| preproduction | calculator.js | PASS |
| preproduction | enquiry.js | PASS |
| preproduction | schema.sql | PASS |
| preproduction | _headers | PASS |
| preproduction | _routes.json | PASS |
| preproduction | functions/api/enquiries.js | PASS |
| preproduction | JS syntax calculator.js | PASS |
| preproduction | JS syntax enquiry.js | PASS |
| preproduction | JS syntax functions/api/enquiries.js | PASS |
| preproduction | SQLite schema parse | PASS |
| preproduction | Navigation targets | PASS |
| preproduction | Routes JSON | PASS |
| preproduction | Atomic rate limiting | FAIL / ACTION REQUIRED |
| preproduction | No public schema/sql in deploy root | FAIL / ACTION REQUIRED |

## Release blockers

1. Rate limiting uses a separate SELECT and increment; concurrent requests may exceed the intended five-per-hour threshold. Use Cloudflare edge rate limits or atomic DB enforcement and test concurrency.
2. Source tree uses `pages_build_output_dir = "."` and deploys `.`; this may publish internal files such as `schema.sql`, `README_DEPLOY.md`, `SECURITY_NOTES.md`, and example Wrangler configuration as static assets. Separate public assets from deployment-only files and verify 404s for sensitive paths.
3. No real Cloudflare D1 binding, HTTPS, WAF, Cloudflare Access, or live enquiry save has been tested.
4. Privacy retention/deletion, incident response, backup restoration, authorization for corporate claims, and live browser/mobile accessibility require approval or testing.

## Recommendation

Do not promote to production until the blockers are remediated and staging end-to-end tests pass.