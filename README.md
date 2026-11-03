# Datta Guru Tech Solution

Official web application, API services, and infrastructure platform for **Datta Guru Tech Solution** — specializing in IT Infrastructure, Cybersecurity, GRC Advisory, and On-site Technical Staffing.

Associated with **Aletheia Technologies Pvt Ltd** and **Aletheia Infotech Pvt Ltd**.

Environment-specific variable templates and setup notes are available in [`preproduction/`](./preproduction/) and [`production/`](./production/). Keep credentials, databases, and `RATE_LIMIT_SALT` values isolated; store real secrets in the hosting provider, not in the repository. These files document configuration and do not themselves provision hosted resources.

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
- **Dual-Environment Infrastructure**: Isolated **Production** and **Pre-production (Staging)** environments defined in [`render.yaml`](./render.yaml).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Semantic HTML5, Modern CSS3 (Grid, Flexbox, Custom Properties), Vanilla JS (ES6+) |
| **Backend** | Node.js 22 LTS (Native `http`, `crypto`, `url`, `pg` client) |
| **Database** | PostgreSQL 16 (Tables: `enquiries`, `reviews`, `request_limits`) |
| **Deployment / Cloud** | Render.com Infrastructure as Code ([`render.yaml`](./render.yaml)) |
| **CI / Smoke Tests** | Native Node.js test runner (`npm test`) |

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

Before enabling the workflow, configure its environment-scoped secrets and approval gate as described in the [deployment workflow guide](./deployment/DEPLOYMENT_WORKFLOW.md). For environment-specific variables and preproduction deployment checks, see the [production setup notes](./production/README.md), [preproduction setup notes](./preproduction/README.md), and [Render preproduction guide](./deployment/PREPRODUCTION_RENDER.md).

---

## 📄 License & Ownership

© 2026 Datta Guru Tech Solution. All rights reserved.  
Headquarters: 407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072.
