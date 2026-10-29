# Pre-deployment remediation report — 2026-10-29

## Corrected
- Dedicated `public/` directory prevents accidental serving of SQL schemas and deployment notes.
- Cloudflare Pages Functions are kept in the project `functions/` tree, separate from static assets.
- Atomic D1 UPSERT counter increment with RETURNING replaces race-prone read-then-write rate limiting.
- Missing Origin is rejected for browser form submissions (non-browser integrations require deliberate design).
- Distinct staging and production directories, projects and databases are specified.

## Checks performed
- Node syntax checks of all JavaScript files in both environments.
- SQLite schema execution and atomic UPSERT statement test.
- HTML fragment targets checked.
- No SQL or Wrangler config inside `public/`.
- Both deployment ZIPs pass ZIP integrity checks.

## NOT verified / deployment blockers
- Actual Cloudflare account access, D1 bindings, secrets and Pages Functions publishing.
- Live form POST and persisted D1 record, concurrent load testing, WAF limits, bot defense.
- Staging Cloudflare Access policy and account permissions.
- Browser, mobile, accessibility, security-header and penetration tests on the live host.
- Privacy, retention/deletion, corporate associations and service claims approved by owner/legal adviser.
- D1 backup/export and restore drill, operational alerting and incident response.

**Decision:** Static checks passed. Stage first. Production approval remains blocked pending live and business verification.
