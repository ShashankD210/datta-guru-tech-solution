# Security architecture and operational readiness

**Last reviewed:** 2 November 2026
**Scope:** Datta Guru Tech Solution website, Render production (`main`), Render preproduction (`staging`), and the supported on-premises Debian/Ubuntu deployment.

This document separates controls visible in this repository from hosting settings and operating procedures that still need verification. A code setting is not evidence that a provider-side control is enabled. This document is not legal advice, an audit report, or a claim of certification or regulatory compliance.

## Current application controls

The source currently implements:

- Separate production and preproduction services, database connection strings, `APP_ENV` values, and generated rate-limit salts in [`render.yaml`](../render.yaml). The on-premises installer creates the same separation with environment-specific systemd services, directories, databases, and environment files.
- TLS for PostgreSQL, required by the server configuration; certificate validation uses Node.js defaults or the configured `DATABASE_SSL_CA` for the on-premises generated CA. Both Render services set `DATABASE_SSL=true`.
- Response headers including CSP, frame restrictions, `nosniff`, referrer policy, and HSTS. HSTS is one year and does not request `includeSubDomains` or preload because control of every subdomain has not been verified.
- Request size and field validation, same-origin checks for submissions, parameterized SQL, a salted hash for the rate-limit key, and pending-by-default review submissions.
- Server request/header timeouts and a header-count limit to reduce slow-client and oversized-header resource exhaustion.
- Rate limiting selects the rightmost valid IP in `X-Forwarded-For`, falling back to the socket address. This is safe only when a trusted Render ingress or on-premises reverse proxy overwrites or appends the actual client address; verify the selected ingress behavior before relying on IP-based abuse controls.
- A health endpoint that reports database unavailability and a review endpoint that returns an error status on database failure rather than a success-shaped empty result.
- Smoke tests executed by `npm test` / `npm run build`.

Hosted services verify the required schema at startup but do not apply migrations (`DB_MIGRATIONS_ENABLED=false`); schema changes run through the controlled `db:apply` operation. This allows the runtime database role to omit schema-management privileges after the initial schema/bootstrap step. Production and preproduction data are segregated in configuration, but actual service/database creation and permissions must be checked in Render or on the on-premises server.

## Required deployment checks

Complete and record these checks separately for **production** and **preproduction** in the hosting provider before using either environment for personal data:

1. **Identity and access:** require MFA for GitHub, Render, DNS, and any operational accounts; use named users, minimum necessary roles, promptly remove departing users, and review access at least quarterly. Restrict who can change production environment variables and deploy production. For on-premises servers, restrict SSH keys, sudo, systemd, and `/etc/datta-guru` access to named operators.
2. **Environment separation:** verify the production and preproduction services use different databases, credentials, salts, and access grants. Preproduction must contain synthetic data only. Do not copy production submissions into it.
3. **Database and transport:** verify the database is not publicly reachable, the connection is TLS-protected, certificate verification succeeds, and the hosting provider's or on-premises platform's encryption-at-rest controls and key-management terms are documented. Do not disable certificate validation to work around TLS issues.
4. **Location and processors:** verify the actual service and database regions, provider subprocessors, support access, transfer terms, and customer/contractual requirements. The Blueprint currently specifies Oregon; this is configuration, not confirmation of the deployed location or a legal transfer assessment.
5. **Backups and recovery:** confirm backup frequency, retention, access, and restore procedure against the chosen service plan or on-premises backup system. Perform and record a restore test before relying on backups. Do not claim a recovery point or recovery time objective until tested.
6. **Logs and incident response:** identify the provider logs available, their region, access, retention, and export procedure. Avoid logging submitted form fields, credentials, or raw personal data. Assign an incident owner and escalation contacts, preserve evidence, rehearse containment/recovery, and assess notification duties promptly after an incident.
7. **Retention and data requests:** enquiries are manually managed with no fixed automatic expiry; approved reviews remain until withdrawn; hashed rate-limit records are swept after their hourly bucket expires. There is no authenticated administrative workflow for enquiries/reviews. The business owner and counsel must define manual review/deletion procedures for enquiries and reviews and test requests for access/correction/deletion where applicable before claiming those processes are operational. The five-minute in-process cleanup interval is best-effort and does not apply to hosting/network logs.
8. **Supply chain and release:** CI pins GitHub Actions to immutable commit SHAs and Dependabot is configured for weekly npm/Actions update PRs. GitHub repository settings now require SHA-pinned actions, allow only `actions/checkout` and `actions/setup-node`, and have Dependabot alerts and security updates enabled. Protect `main` and `staging` with pull-request review, required CI checks, and restricted direct pushes. GitHub API checks found branch protection unavailable on the current private-repository plan and code scanning is not enabled; enable suitable alternatives or upgrade the plan.
9. **Public assets:** verify both preview folders contain public site content only; never place environment files, private exports, or test data in deployed static folders.
10. **Plan suitability:** preproduction currently uses Render free plans. The preproduction database may expire under provider plan rules; verify current expiry and backups in Render and use synthetic data only. Select an appropriate paid plan if continuity, backups, or retention require it.

Do not accept real personal data in a newly provisioned environment until its database connection, access permissions, provider settings, privacy notice, retention process, and incident contacts have been checked.

## Live deployment status

On 2 November 2026, HTTPS checks to the configured production and preproduction Render service hostnames returned `404` with `x-render-routing: no-server`. No live application instance was available to verify. Source changes and Blueprint settings in this repository must not be treated as active production controls until the Render services are provisioned/resumed, deployed from `main` and `staging`, and their health checks and database connections are confirmed.

## Privacy and India-law readiness

The site processes enquiry name, email, optional phone, service interest, and message. Enquiry records are not automatically deleted; they require manual lifecycle management. Review submissions include the submitter's name, optional company, rating, and comment; an approved review is publicly displayed and retained until withdrawn. Consent timestamps and environment labels are stored. Rate limiting stores a salted hash rather than the submitted IP in the application's `request_limits` table; prior hourly buckets are deleted by an in-process sweep every five minutes. Hosting/network logs may have separate handling and retention.

The [privacy notice](../public/privacy.html) describes these purposes and a contact route. Before production use, the business should verify the responsible legal entity and contact details, third-party hosting disclosures, actual storage/transfer locations, a concrete retention schedule, the request-handling process, and the exact consent language. The published contact email is a request contact; do not describe it as a formally appointed statutory officer unless that appointment has been made.

For India, counsel should assess the Digital Personal Data Protection Act, 2023, the notified DPDP Rules and their commencement/transition dates, and any applicable sector or contract requirements. Requirements may commence in phases; confirm the Gazette notifications applicable on the date of processing rather than assuming every provision is already effective. Build consent, notice, rights-request, security-safeguard, processor, and breach-response processes to the applicable requirements.

Separately, review the [CERT-In Directions under section 70B](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) and current official guidance with counsel and the hosting provider. They include specified cyber-incident reporting and log-retention directions for entities in scope. Confirm applicability, covered incident types, reporting contacts, and whether provider logs satisfy the relevant retention and availability needs; do not assume application logs alone are sufficient.

### Official references

- [Digital Personal Data Protection Act, 2023 — India Code](https://www.indiacode.nic.in/)
- [MeitY Data Protection Framework](https://www.meity.gov.in/data-protection-framework)
- [CERT-In Directions, 28 April 2022](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf)

These references are starting points. Check the latest Gazette publications and authoritative regulator guidance before making legal or compliance representations.
