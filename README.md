# Datta Guru Tech Solution

Official web application, API services, and infrastructure platform for **Datta Guru Tech Solution** — specializing in IT Infrastructure, Cybersecurity, GRC Advisory, and On-site Technical Staffing.

Associated with **Aletheia Technologies Pvt Ltd** and **Aletheia Infotech Pvt Ltd**.

Environment-specific variable templates and setup notes are available in [`preproduction/`](./preproduction/) and [`production/`](./production/). Keep credentials, databases, and `RATE_LIMIT_SALT` values isolated; store real secrets in the hosting provider, not in the repository. These files document configuration and do not themselves provision hosted resources.

For the complete runtime matrix, environment variables, deployment boundaries, validation commands, and troubleshooting guidance, see the [Environment Details](./deployment/ENVIRONMENT_DETAILS.md) guide.

For the complete implementation sequence from local development through mobile builds, hosted deployment, on-premises installation, promotion, rollback, and acceptance, see the [Environment Implementation Guide](./deployment/ENVIRONMENT_IMPLEMENTATION_GUIDE.md).

---

## 📖 System Architecture & Technical Specifications

For an in-depth architectural breakdown, sequence flows, data models, and multi-environment deployment details, please see our dedicated documentation:

- 👉 **[System Architecture Documentation (docs/ARCHITECTURE.md)](./docs/ARCHITECTURE.md)**
- 🛡️ **[Security Architecture & Defense-in-Depth Framework (docs/SECURITY_ARCHITECTURE.md)](./docs/SECURITY_ARCHITECTURE.md)**

---

## 🚀 Key Platform Features

- **Responsive Multi-Page Website**: Dedicated pages for Home, Company, Partners, Service Overview, Mobile App, Clients, FAQ, Contact, and Privacy.
- **Individual Service Pages**: Separate detail pages for all 10 service areas, linked from the Services navigation.
- **Mobile Applications**: Separate native Android and iOS app projects. The Mobile App page will publish signed install/store links after platform release builds are ready; no APK, IPA, or store listing is available yet.
- **Secure Consultation Inquiries (`/api/enquiries`)**: Input validation, bot honeypots, SHA-256 rate limiting, and automated reference generation (`DG-XXXXXXXX`).
- **Moderated Customer Reviews (`/api/reviews`)**: Client submission pipeline where reviews require administrative approval before being published.
- **Role-specific Portal Entry Points**: Separate vendor, client, and customer login pages are available in every website environment. The authentication service must be connected before real credentials are entered.
- **Multi-Environment Infrastructure**: Isolated **Development**, **Pre-production (Staging)**, and **Production** environments, deployable through Render or the on-premises SSH installer.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Semantic HTML5, Modern CSS3 (Grid, Flexbox, Custom Properties), Vanilla JS (ES6+) |
| **Backend** | Node.js 22 LTS (Native `http`, `crypto`, `url`, `pg` client) |
| **Database** | PostgreSQL 16 (Tables: `enquiries`, `reviews`, `request_limits`) |
| **Deployment** | Render.com Blueprint ([`render.yaml`](./render.yaml)) or Debian/Ubuntu on-premises installation ([`deployment/on-premises/`](./deployment/on-premises/)) |
| **CI / Smoke Tests** | Native Node.js test runner (`npm test`) |

The supported runtime is Node.js 22 with npm 10 or newer. The required Node version is recorded in [`.nvmrc`](./.nvmrc), and package-manager compatibility is declared in [`package.json`](./package.json).

---

## 💻 Local Development

### 1. Installation
```bash
npm ci
```

### 2. Run Tests
Runs syntax checks across all modules and executes the end-to-end integration smoke test suite:
```bash
npm test
```

### 3. Start Local Web Service
Ensure you have a PostgreSQL database accessible, set the required environment variables, and launch:
```bash
cp deployment/environments/website/development.env.example .env
# Edit .env and set DATABASE_URL and a private RATE_LIMIT_SALT.
node --env-file=.env render-server.js
```

The equivalent explicit setup is:
```bash
export DATABASE_URL="postgres://user:password@localhost:5432/datta_guru_dev"
export RATE_LIMIT_SALT="minimum-24-character-secret-salt-here"
export DATABASE_SSL="false"
npm start
```

---

## 🌐 Multi-Environment Deployment (Render Blueprint)

This repository includes a multi-environment blueprint configured in [`render.yaml`](./render.yaml):

1. **Production Environment**:
   - **Service**: `datta-guru-tech-production`
   - **Branch**: `main`
   - **Database**: `datta-guru-tech-production-db` (PostgreSQL 16)
   - **Domain**: `dattagurutech.com`

2. **Pre-Production (Staging) Environment**:
   - **Service**: `datta-guru-tech-preproduction`
   - **Branch**: `staging`
   - **Database**: `datta-guru-tech-preproduction-db` (PostgreSQL 16)
   - **Domain**: `staging.dattagurutech.com`

For initial provisioning, log in to [Render](https://render.com), click **New +** → **Blueprint**, and connect this repository. Once the Blueprint has created the services and databases and GitHub deployment settings are configured, GitHub Actions can deploy preproduction from `staging` and production from `main` (with approval in the GitHub `production` Environment). Deployments remain disabled until their repository enable variables are explicitly set. Use the workflow's manual dispatch options for a service deployment or a standalone database-schema application.

Before enabling the Render workflow, configure its environment-scoped secrets and approval gate as described in the [deployment workflow guide](./deployment/DEPLOYMENT_WORKFLOW.md). For environment-specific variables and preproduction deployment checks, see the [production setup notes](./production/README.md), [preproduction setup notes](./preproduction/README.md), and [Render preproduction guide](./deployment/PREPRODUCTION_RENDER.md). For on-premises installation, use the separate [SSH installer](./deployment/on-premises/README.md).

For a consolidated environment reference, see [deployment/ENVIRONMENT_DETAILS.md](./deployment/ENVIRONMENT_DETAILS.md).

## 🖥️ On-Premises Deployment

The website can also be installed on a Debian or Ubuntu server. The installer asks for the remote server IP or hostname, SSH account, environment, Git branch, and application port, then installs Node.js 22, PostgreSQL 16, dependencies, secrets, and a systemd service. Run it from the repository root:

```bash
chmod +x deployment/on-premises/install.sh
deployment/on-premises/install.sh
```

See the [on-premises installation guide](./deployment/on-premises/README.md). Render and on-premises deployments use the same environment names and application validation rules, but their infrastructure, credentials, backups, TLS termination, and operational ownership remain separate.

---

## 📄 License & Ownership

© 2026 Datta Guru Tech Solution. All rights reserved.  
Headquarters: 407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072.
