# Production and preproduction environment audit

**Audit date:** 2 November 2026
**Repository revision:** `79d4adebc660228d46417db1cf0462d1b58f994e`
**Environments in scope:** Render production (`main`) and preproduction (`staging`), repository configuration, GitHub Actions and dependency security.

## Executive summary

The local application build and smoke tests pass, and the production dependency audit reports no known vulnerabilities. The two configured Render service URLs are **not currently serving an application**: both health checks returned `404` with `x-render-routing: no-server`. Consequently, this was a configuration and repository audit—not a verification of live hosting controls or a penetration test. Do not treat code changes as deployed controls until both services are running and their health checks pass.

GitHub security settings were checked and tightened during this audit. Dependabot alerts and security updates are enabled, GitHub Actions requires commit-SHA references, and the allowlist is limited to the two Actions used by CI. The latest hosted CI runs nevertheless failed at startup with no jobs. The allowlist patterns have since been refined to include Action refs, but GitHub would not rerun the old runs because the workflow was marked broken. A new push is needed to verify hosted CI.

## Checks conducted

| Area | Check | Result |
|---|---|---|
| Branches | Compare `main` and `staging` remote revisions | Both pointed to `79d4adebc660228d46417db1cf0462d1b58f994e` during the audit. |
| Application | `npm test` | Passed; build generated both preview folders and smoke tests passed. |
| Dependencies | `npm audit --audit-level=low` | 0 vulnerabilities. |
| Production runtime | HTTPS `/healthz` | `404`, `x-render-routing: no-server`; no live service to inspect. |
| Preproduction runtime | HTTPS `/healthz` | `404`, `x-render-routing: no-server`; no live service to inspect. |
| GitHub Dependabot | Open dependency alerts and security updates | 0 open alerts; security updates enabled. |
| GitHub Actions policy | Allowed actions and SHA requirement | SHA pinning required; only `actions/checkout@*` and `actions/setup-node@*` allowed. |
| GitHub branch protection | `main` protection API | Unavailable on the current plan for this private repository. No ruleset/protection was verified. |
| GitHub code scanning | Code-scanning alerts API | Code scanning is not enabled. |
| Hosted CI | Runs for revision `79d4ade` | `main` and `staging` runs ended in `startup_failure` with no jobs. Allowlist ref patterns were changed afterward; a new run is still required. |

Commands and remote checks are point-in-time results from the audit date. A clean `npm audit` does not replace ongoing updates or a full security assessment.

## Findings and recommended actions

| Priority | Finding | Environment | Recommendation / next action |
|---|---|---|---|
| **P1 — availability** | Neither configured Render hostname currently routes to a server. Live TLS termination, application headers, APIs, database access, and deployment settings could not be verified. | Production and preproduction | In Render, confirm each service exists and is not suspended, deploy from the correct branch, verify database attachment and `/healthz` returns `200`, and test the public site and forms. Re-run this audit after deployment. |
| **P1 — release gate** | Hosted CI for the latest revision failed at startup before creating a job. | GitHub / both branches | Trigger a new push after the updated action allowlist and verify CI completes on both `main` and `staging`. Do not treat local test success as a hosted check. |
| **P1 — release controls** | Branch protection is not available for this private repository on the current GitHub plan; direct pushes may bypass review and required CI. | GitHub / both branches | Upgrade to a plan supporting private-repository rulesets or otherwise establish an equivalent gated release process. Require review, CI checks, and restrict who can update production. |
| **P2 — hosting evidence** | Render’s actual DB exposure, region, encryption-at-rest, backup schedule, restore behavior, provider log retention, and account MFA cannot be established from the repo. Blueprint databases are configured for Oregon; preproduction uses a free plan. | Render / both environments | Verify and record each setting in Render. Confirm the plan’s expiry and backup limitations; keep synthetic data only in preproduction. Test a restore. Assess the configured US region, subprocessors, and transfer terms with counsel before processing personal data. |
| **P2 — code scanning** | GitHub code scanning is not enabled. | GitHub / repository | Enable an available static-analysis/code-scanning option or run an equivalent reviewed scanner in CI. Review findings before release. |
| **P2 — personal-data lifecycle** | Enquiries are manually managed and have no automatic expiry; reviews remain until withdrawn. There is no authenticated in-app admin workflow for handling deletion or moderation requests. | Production and preproduction | Define an owner and documented manual process for access, correction, withdrawal, deletion, and review moderation. Test requests and ensure preproduction uses synthetic data. Set any retention period only after business/legal approval. |
| **P2 — trusted client address** | Abuse limiting uses the rightmost valid `X-Forwarded-For` value and falls back to the socket address. The code cannot prove how the deployed ingress constructs that header. | Production and preproduction | Verify Render’s proxy behavior. If the ingress does not append/overwrite the real client address, use a trusted provider header or socket IP instead; do not trust arbitrary client-supplied forwarding headers. |
| **P3 — operational response** | CERT-In and applicable DPDP duties require organization-specific assessment; this repository cannot confirm reporting contacts, provider-log adequacy, or legal applicability. | All environments | Have Indian counsel confirm currently effective provisions, incident reporting applicability, data-transfer terms, privacy wording, and retention. Name an incident owner and rehearse escalation and evidence preservation. |

## Controls observed in source

The application source contains separate environment configuration, PostgreSQL TLS requirements outside local development, request validation and size limits, same-origin submission checks, parameterized SQL, rate limiting, security headers, pending review moderation, and cleanup of expired rate-limit rows. These are source-level controls; deployment and provider behavior remain unverified.

The security architecture and operator checklist is maintained in [`SECURITY_ARCHITECTURE.md`](./SECURITY_ARCHITECTURE.md). Environment-specific setup notes are in [`production/README.md`](../production/README.md) and [`preproduction/README.md`](../preproduction/README.md).

## Scope limitations

- No Render account access was available for dashboard configuration, database grants, backups, logs, service state, or actual deployed branch/revision.
- Both public Render endpoints returned `no-server`, so there was no live application to probe.
- No authenticated or intrusive penetration testing, database data inspection, cloud-account review, legal opinion, or formal compliance certification was performed.
- The report does not claim that the organization is compliant with any law, standard, or certification.
