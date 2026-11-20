# Recommended GitHub repository settings

**Repository:** `ShashankD210/datta-guru-tech-solution`
**Deployment branches:** `main` → Render production; `staging` → Render preproduction
**Last reviewed:** 2 November 2026

On-premises installation is operator-initiated from a checked-out repository using [`deployment/on-premises/install.sh`](../deployment/on-premises/install.sh). It is not triggered by GitHub Actions and requires separate SSH access, server approval, backups, and operational change control.

This guide covers GitHub repository controls that complement the Render environment checklist in [`SECURITY_ARCHITECTURE.md`](./SECURITY_ARCHITECTURE.md). GitHub controls do not replace Render access controls, database protection, backups, or incident procedures.

## Current status observed

- The repository is private.
- GitHub Actions requires commit-SHA-pinned actions. The allowlist is restricted to `actions/checkout` and `actions/setup-node`.
- Dependabot alerts and automated security updates are enabled. The audit found zero open dependency alerts.
- CI is configured for pushes and pull requests targeting `main` and `staging`, but hosted runs for the latest audited revision failed at startup before creating jobs. Local `npm test` passes. Verify hosted CI with a new run before treating it as a release check.
- Branch protection/rulesets are not available for this private repository on the current GitHub plan.
- GitHub code scanning is not enabled.

Recheck these settings periodically; repository plan capabilities and settings can change.

## Recommended settings

### 1. Protect production (`main`) and preproduction (`staging`)

Use GitHub Rulesets or branch protection where available. Configure equivalent rules for both branches:

- Require changes to enter through pull requests; prohibit direct pushes except tightly controlled emergency administrators.
- Require at least **one approval** from someone other than the author. For a small team that cannot provide independent review, document an owner-approved exception and do not treat self-approval as independent review.
- Dismiss stale approvals when new commits are pushed; require approval of the most recent reviewable push where the plan supports it.
- Require the CI status check to pass before merging. Select the workflow's actual check name after a successful hosted run; do not guess the check identifier.
- Require conversation resolution before merging.
- Block force pushes and branch deletion.
- Keep administrators subject to the same rules where possible; record any bypass actors and review their use.

**Production release:** merge only tested changes into `main`. Restrict who can merge or modify deployment configuration. Confirm Render auto-deploys the intended `main` branch and verify the production health check after release.

**Preproduction release:** merge candidate changes into `staging`, run the same CI checks, and validate the Render preproduction service before promoting the same reviewed changes to `main`. Use synthetic data only in preproduction.

If the current plan cannot enforce these controls on a private repository, upgrade to a plan that supports private-repository rulesets or select another private Git hosting plan with equivalent gates. Until then, minimize write access, require manual review by team procedure, and clearly treat this as a temporary compensating control—not enforced branch protection.

### 2. Actions and CI

- Retain least-privilege workflow permissions (`contents: read` for test-only CI).
- Continue pinning every third-party action to a full commit SHA. Review Dependabot's proposed SHA updates before merging.
- Keep the allowed-actions list limited to required publishers/actions; the repository currently permits only `actions/checkout` and `actions/setup-node`.
- Keep `persist-credentials: false` on checkout for workflows that do not need to push.
- Do not put Render API keys, database URLs, or salts in workflow YAML, repository files, or logs. Store application runtime secrets in Render's environment settings. If a future deployment workflow needs credentials, use narrowly scoped GitHub environment secrets with approval gates and rotate them.
- Do not add a required status check until a hosted CI run completes successfully and its check name is known.

### 3. Secrets and dependency security

- Keep Dependabot alerts and security updates enabled; review update PRs and investigate compatibility/test failures rather than auto-merging blindly.
- Keep `.env`, populated environment files, private exports, and credentials out of Git. Enable push protection/secret scanning if available on the repository plan. If a secret is committed, revoke/rotate it immediately; deleting the file or rewriting history is not sufficient.
- Review repository secrets and collaborators periodically; remove unused credentials and access.
- Use a supported Node.js LTS runtime and update it deliberately in Render and CI together.

### 4. Code scanning and supply chain

- Enable GitHub code scanning/CodeQL if the plan supports it. Otherwise, add a maintained scanner in CI only after checking that its Action publisher/ref complies with the repository's Actions allowlist and SHA-pinning rule.
- Keep `npm audit` and the existing smoke tests in the release process. Review high/critical advisories promptly and record accepted exceptions with an owner and expiry.
- Do not claim a clean dependency scan means the application is vulnerability-free or has passed a penetration test.

### 5. Repository access and governance

- Require MFA for all GitHub users and use individual accounts; never share credentials.
- Grant write/admin access only to people who need it. Keep day-to-day contributors at the lowest role that allows their work.
- Review collaborators, teams, deploy keys, GitHub Apps, OAuth grants, and repository secrets at least quarterly and after personnel changes.
- Protect the default branch and use pull requests for workflow, Render Blueprint, schema, and security-documentation changes.
- Keep private vulnerability disclosure enabled, if available, and publish a security contact in the repository's security policy.

## Setup and verification checklist

Complete these steps in **GitHub → Settings**:

1. **Actions → General:** verify SHA pinning and the selected-action allowlist; review workflow permissions and fork-PR policy.
2. **Branches / Rules:** configure rules for both `main` and `staging` as described above; confirm the settings are enforced for private repositories on the active plan.
3. **Code security and analysis:** verify Dependabot alerts and security updates; enable secret scanning/push protection and code scanning where available.
4. **Access:** inspect collaborators, teams, deploy keys, GitHub Apps, and secrets; require MFA through account/organization policy.
5. **CI:** resolve the current Actions startup failure. Push a test change or make a reviewed PR and confirm the test job starts and passes on both branches. Then configure that successful check as required.
6. **Deployment:** verify Render's production branch is `main` and preproduction branch is `staging`; confirm each service's environment variables and database remain separate.
7. **Evidence:** record the date, owner, settings, exceptions, and evidence (screenshots or exported settings) without including secrets. Recheck quarterly and after plan or deployment changes.

## Out of scope

GitHub settings cannot verify Render service availability, TLS termination, private database networking, database roles, encryption at rest, backups/restores, provider log retention, region, account MFA in Render, or DPDP/CERT-In legal applicability. Track these separately in the [environment security checklist](./SECURITY_ARCHITECTURE.md).
