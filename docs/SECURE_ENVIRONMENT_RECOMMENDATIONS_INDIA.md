# Secure Environment Recommendations and Implementation Checklist

**Project:** Datta Guru Tech Solution  
**Scope:** Website, Node.js API, PostgreSQL, GitHub, hosting, and operations  
**Prepared:** 21 November 2026

> This document turns the existing architecture, environment audit, repository settings, and security architecture into implementation actions. It is not legal advice, a security certification, or proof that provider settings are enabled. Verify platform terms and current Gazette notifications before making compliance claims.

## 1. Recommended deployment approach

### Zero-cost demonstration

For a brochure/demo site that does not collect real personal data:

- Host the static public website on Cloudflare Pages or an equivalent static host.
- Disable enquiry and review submissions, or use synthetic test data only.
- Keep staging synthetic. Never copy production enquiries into staging.
- Use Render free services only for temporary testing. Render states that free instances are for testing/hobby projects and its free PostgreSQL database expires after 30 days.
- Do not present a free-tier setup as having production availability, backups, support, or compliance guarantees.

Cloudflare Pages static assets are free under its current plan. The existing Node.js API cannot be moved to Cloudflare Workers unchanged; that requires code adaptation. Moving PostgreSQL to Cloudflare D1 requires a database migration.

### Real enquiry collection

Before collecting real submissions, choose a platform setup with documented:

- Application and database region appropriate to the business and legal obligations.
- Encryption in transit and at rest, managed backups, and tested restoration.
- Access controls, audit evidence, support/escalation, and incident response.
- Sufficient uptime and data retention for business needs.
- Data processing terms, subprocessors, support access, and backup/log locations.

Supabase lists Mumbai (ap-south-1) as an available database region. Region choice helps with data location but does not prove every log, backup, support operation, or connected service remains in India. Its free plan does not include automatic backups; arrange and test separate exports if using it for a demo.

## 2. Launch gate

Do not accept real personal data until these are verified:

- [ ] Production and staging are deployed from the intended branches.
- [ ] Health endpoint succeeds and the application reaches its database.
- [ ] Environments use separate databases, credentials, secrets, and rate-limit salts.
- [ ] Database exposure, TLS validation, encryption at rest, backup settings, and restore behavior are checked in the provider dashboard.
- [ ] Provider regions, backup regions, logs, subprocessors, support access, and terms are reviewed.
- [ ] Staging contains synthetic data only.
- [ ] Privacy notice, responsible entity, contact details, and consent wording are verified.
- [ ] Retention/deletion procedure and an accountable owner are established.
- [ ] Incident contacts and CERT-In escalation process are established.
- [ ] Required logs are being captured and retained appropriately.
- [ ] Hosted GitHub Actions startup failure is resolved and CI passes on both branches.
- [ ] Release review and rollback steps are documented.

The 2 November 2026 audit reported both Render URLs returning 404 with x-render-routing: no-server. Recheck live status; this was a point-in-time finding.

## 3. Implementation checklist

### P0 — Availability and environment correctness

- [ ] Verify or provision production from main and preproduction from staging.
- [ ] Verify health checks, database attachment, public HTTPS routes, and API behavior.
- [ ] Record each environment's URL, deployed revision, database identifier, region, and verification date.
- [ ] Confirm deployed static folders contain only intended public assets.
- [ ] Alert an operator when health checks or database access fail.

### P0 — Accounts and secrets

- [ ] Require MFA for GitHub, hosting, DNS/domain, email, and server administration accounts.
- [ ] Use named accounts; prohibit shared administrator credentials.
- [ ] Grant minimum necessary roles and remove access promptly after personnel changes.
- [ ] Restrict production deployments and secret changes to designated operators.
- [ ] Store runtime secrets only in protected provider settings or server secret storage.
- [ ] Keep environment files, database URLs, salts, tokens, and private exports out of Git and public folders.
- [ ] Rotate exposed credentials immediately; deleting a committed file is not sufficient.
- [ ] Use separate high-entropy secrets for each environment.

### P0 — Data minimization and lifecycle

- [ ] Inventory each field: name, email, phone, service interest, enquiry message, review name/company/comment, consent time, and security logs.
- [ ] For each field, record purpose, access, processor, location, and retention.
- [ ] Remove fields without a clear business purpose.
- [ ] Explain that submitted reviews may be published after moderation and provide a way to request removal.
- [ ] Define an owner and procedure for applicable access, correction, withdrawal, deletion, and grievance requests.
- [ ] Implement expiry/deletion for enquiries and reviews using an approved retention schedule.
- [ ] Account for backup/export copies in the retention process where appropriate.
- [ ] Do not describe a contact address as a formally appointed statutory officer unless that appointment exists.

### P1 — Application and database

- [ ] Separate schema migration permissions from the normal runtime database account. The architecture says tables are created at startup, so the current runtime connection requires schema privileges.
- [ ] Run migrations as a controlled release step; give the runtime account only necessary table permissions.
- [ ] Verify parameterized SQL, input validation, request size limits, error handling, timeouts, and security headers in the live deployment.
- [ ] Verify proxy behavior before trusting X-Forwarded-For for rate limiting; reject arbitrary client-supplied forwarding headers.
- [ ] Keep reviews pending until an authorized moderator approves them.
- [ ] If adding an admin workflow, protect it with MFA, role-based access, audit logs, and restricted network access.
- [ ] Avoid logging form contents, credentials, secrets, or unnecessary personal data.
- [ ] Alert on submission abuse, unusual traffic, database errors, failed deployments, and unexpected production setting changes.

### P1 — GitHub and release process

- [ ] Fix the hosted Actions startup failure and verify successful CI on main and staging.
- [ ] Configure protected branch rules where available: pull requests, independent review, passing CI, resolved conversations, no force-push/deletion, and limited bypass.
- [ ] If the plan cannot enforce private-repository rules, minimize write access and use a documented manual review gate until an enforceable equivalent is available.
- [ ] Pin third-party Actions to full commit SHAs and keep the action allowlist minimal.
- [ ] Use least-privilege workflow permissions; test-only CI should not need write access.
- [ ] Keep Dependabot alerts/security updates enabled; investigate high/critical advisories promptly.
- [ ] Enable secret scanning/push protection and code scanning where available.
- [ ] Do not require a CI status check until a hosted run passes and the real check name is known.
- [ ] Restrict who can change deployment configuration and production branch mappings.
- [ ] Promote the same reviewed change from staging to production and verify production health.

### P1 — Backups, logs, and incident response

- [ ] Confirm backup frequency, retention, access roles, encryption, and location with the provider.
- [ ] Keep an independent encrypted backup/export where appropriate.
- [ ] Perform a restore drill and record results. Do not claim recovery objectives until tested.
- [ ] Identify application, database, network, identity, and administrative logs available from providers.
- [ ] Confirm log access, tamper protection, export procedure, retention, and jurisdiction.
- [ ] Appoint an incident owner and maintain provider, legal, CERT-In, and other applicable escalation contacts.
- [ ] Create an incident checklist: contain access, preserve evidence, assess affected systems/data, contact providers, and evaluate reporting duties.
- [ ] Rehearse a restore and incident scenario periodically.

## 4. India regulatory readiness

### DPDP Act and Rules

The DPDP Act and Rules were notified with phased commencement. Under notifications published on 13 November 2025, the main processing obligations and Rules 3 and 5–16 are scheduled to commence 18 months later, on **13 May 2027**. Rule 4 has a separate one-year commencement date. Confirm applicable provisions and any later notifications/corrigenda with Indian counsel before launch or making compliance claims.

Prepare for applicable requirements covering notice and purpose, consent/withdrawal where required, data-principal requests, security safeguards, processor arrangements, breach response, and retention. Notified Rule 6 includes safeguards such as encryption/obfuscation/masking/tokenization as appropriate, access controls, logging/monitoring/review, backups/continuity, processor contract safeguards, and retention of relevant logs and personal data for one year for breach detection and investigation, subject to other applicable law. This is a scoped investigation/security retention provision, not a direction to retain every record indefinitely.

### CERT-In Directions

CERT-In's 28 April 2022 directions include a six-hour reporting timeline for specified covered incidents and secure rolling retention of applicable ICT logs for 180 days within Indian jurisdiction. Confirm applicability, covered incident types, provider responsibilities, reporting contacts, and log sufficiency with counsel and the providers. The rate-limit hash table is not a replacement for required ICT security logs.

### Location and transfers

Do not assume Indian law universally requires all website data to be hosted in India. The repository's Oregon setting does not prove the deployed region. Review current law, provider/subprocessor data flows, backup and log locations, customer contracts, and sector/government restrictions. A Mumbai database is a location choice, not proof of overall compliance.

## 5. Operating cadence

### Every release

- [ ] Review changes and CI results.
- [ ] Confirm intended branch, environment, and migrations.
- [ ] Check deployment health and key API behavior.
- [ ] Record revision, deploy time, operator, and rollback point.

### Monthly

- [ ] Review dependency/security alerts.
- [ ] Review suspicious traffic, form abuse, database errors, and failed logins.
- [ ] Confirm backups completed and investigate failures.

### Quarterly and after changes in staff/providers

- [ ] Review account access, MFA, secrets, deploy keys, apps, and provider roles.
- [ ] Review data inventory, retention, processors, and public privacy/contact details.
- [ ] Recheck provider regions, terms, backup locations, and log retention.
- [ ] Run or schedule a restore and incident exercise.

## 6. Related project documents

- [System architecture](./ARCHITECTURE.md)
- [Environment audit](./ENVIRONMENT_AUDIT_REPORT_2026-11-02.md)
- [GitHub repository settings](./GITHUB_REPOSITORY_SETTINGS.md)
- [Security architecture](./SECURITY_ARCHITECTURE.md)

## 7. Official and provider references

- [DPDP Act commencement notification (MeitY Gazette)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf)
- [Digital Personal Data Protection Rules, 2025 (MeitY Gazette)](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)
- [CERT-In Directions under section 70B](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf)
- [CERT-In Directions page and FAQs](https://www.cert-in.org.in/Directions70B.jsp)
- [Render free-tier limitations](https://render.com/docs/free)
- [Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Supabase pricing](https://supabase.com/pricing)
- [Supabase backup documentation](https://supabase.com/docs/guides/platform/backups)
- [Supabase available regions](https://supabase.com/docs/guides/platform/regions)

## 8. Repository changes applied

The repository now implements these source-controlled controls from this checklist:

- Hosted runtimes verify the database schema but do not apply migrations. Use the controlled `db:apply` workflow with a migration-capable connection before the first deployment and after schema changes.
- Proxy-header trust is explicit through `TRUST_PROXY`; hosted examples enable it for the configured Render ingress and local development disables it.
- Environment validation requires the migration and proxy settings and prevents hosted runtime migrations from being enabled accidentally.
- CI and deployment verification fail on high-severity `npm audit` findings.

Provider settings, live availability, database roles, backups/restores, regions, MFA, branch protection, code scanning, retention approval, and legal applicability remain operational items. Record owner, completion date, and evidence for those items only after verification. Do not store secrets or personal data in the evidence.
